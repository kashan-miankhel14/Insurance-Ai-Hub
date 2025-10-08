import { useAuth } from '@/hooks/useAuth'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building, MessageCircle, Phone, Globe, MapPin, Edit, Save, X, Plus } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Navigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { LoadingSpinner, LoadingCard } from '@/components/ui/loading'
import { motion } from 'framer-motion'

interface CompanyProfile {
  id: string
  company_name: string
  company_description: string
  phone: string
  website: string
  address: string
  city: string
  state: string
  zip_code: string
  is_verified: boolean
  verification_status: string
  created_at: string
}

// Updated Lead interface to match the new 'leads' table structure
interface Lead {
  id: string
  created_at: string
  updated_at: string
  customer_name: string
  customer_email: string
  message: string
  status: string
  insurance_types: { // Joined data
    name: string
  } | null
}

interface InsuranceType {
  id: string
  name: string
}

const CompanyDashboard = () => {
  const { user, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [insuranceTypes, setInsuranceTypes] = useState<InsuranceType[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false)
  const [isSubmittingServices, setIsSubmittingServices] = useState(false)
  const [formData, setFormData] = useState({
    company_name: '',
    company_description: '',
    phone: '',
    website: '',
    address: '',
    city: '',
    state: '',
    zip_code: ''
  })

  useEffect(() => {
    if (user) {
      checkCompanyAccess()
    }
  }, [user])

  const checkCompanyAccess = async () => {
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'company') {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "You don't have company access"
      })
      return
    }

    await fetchCompanyData()
  }

  const fetchCompanyData = async () => {
    if (!user) return
    
    setLoading(true)
    
    // The company profile uses the user's ID as the primary key
    const { data: companyData, error: companyError } = await supabase
      .from('company_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (companyError) {
      console.error("Error fetching company data:", companyError)
      setLoading(false)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch company data"
      })
      return
    }

    if (companyData) {
      setCompanyProfile(companyData)
      setFormData({
        company_name: companyData.company_name || '',
        company_description: companyData.company_description || '',
        phone: companyData.phone || '',
        website: companyData.website || '',
        address: companyData.address || '',
        city: companyData.city || '',
        state: companyData.state || '',
        zip_code: companyData.zip_code || ''
      })
    }

    // Fetch leads for the company
    const { data: leadsData, error: leadsError } = await supabase
      .from('leads')
      .select(`
        id,
        created_at,
        updated_at,
        customer_name,
        customer_email,
        message,
        status,
        insurance_type_id,
        insurance_types ( name )
      `)
      .eq('company_id', user.id)
      .order('created_at', { ascending: false })

    if (leadsData) {
      console.log("Leads data:", leadsData); // For debugging
      setLeads(leadsData as unknown as Lead[]);
    } else if (leadsError) {
      console.error("Error fetching leads:", leadsError);
    }

    // Fetch all insurance types for the services tab
    const { data: typesData, error: typesError } = await supabase
      .from('insurance_types')
      .select('*')
      .order('name')

    if (typesData) {
      console.log("Insurance types data:", typesData);
      setInsuranceTypes(typesData);
    } else if (typesError) {
      console.error("Error fetching insurance types:", typesError);
    }

    // Fetch insurance types associated with this company
    const { data: selectedTypesData } = await supabase
      .from('company_insurance_types')
      .select('insurance_type_id')
      .eq('company_id', user.id)

    if (selectedTypesData) {
      setSelectedTypes(selectedTypesData.map(item => item.insurance_type_id))
    }

    setLoading(false)
  }

  const handleUpdateProfile = async () => {
    if (!user) return
    setIsSubmittingProfile(true)

    const { error } = await supabase
      .from('company_profiles')
      .update(formData)
      .eq('id', user.id)

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile"
      })
    } else {
      toast({
        title: "Success",
        description: "Profile updated successfully"
      })
      setEditing(false)
      fetchCompanyData()
    }
    setIsSubmittingProfile(false)
  }

  const handleUpdateInsuranceTypes = async () => {
    if (!user) return
    setIsSubmittingServices(true)

    // Delete existing associations
    await supabase
      .from('company_insurance_types')
      .delete()
      .eq('company_id', user.id)

    // Insert new associations
    if (selectedTypes.length > 0) {
      const insertData = selectedTypes.map(typeId => ({
        company_id: user.id,
        insurance_type_id: typeId
      }))

      const { error } = await supabase
        .from('company_insurance_types')
        .insert(insertData)

      if (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update insurance types"
        })
      } else {
        toast({
          title: "Success",
          description: "Insurance types updated successfully"
        })
      }
    }
    setIsSubmittingServices(false)
  }

  const handleLeadStatusUpdate = async (leadId: string, status: string) => {
    console.log("Updating lead status:", { leadId, status, userId: user?.id });
    
    const { error } = await supabase
      .from('leads')
      .update({ status })
      .eq('id', leadId)

    if (error) {
      console.error("Lead status update error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to update lead status: ${error.message}`
      })
    } else {
      console.log("Lead status updated successfully");
      toast({
        title: "Success",
        description: "Lead status updated"
      })
      fetchCompanyData()
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'contacted':
        return 'bg-secondary text-secondary-foreground'
      case 'closed':
        return 'bg-muted text-muted-foreground'
      case 'new':
      default:
        return 'bg-primary text-primary-foreground'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-destructive text-destructive-foreground'
      case 'medium':
        return 'bg-accent text-accent-foreground'
      case 'low':
        return 'bg-muted text-muted-foreground'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Building className="w-8 h-8 text-primary" />
            Company Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your company profile and leads
          </p>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <LoadingCard key={i} className="h-32" />
              ))}
            </div>
          </div>
        ) : (
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">Company Profile</TabsTrigger>
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="leads">Leads ({leads.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Company Information</CardTitle>
                      <CardDescription>Update your company profile and contact details</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {companyProfile && (
                        <Badge variant={companyProfile.is_verified ? "default" : "secondary"}>
                          {companyProfile.is_verified ? "Verified" : "Pending Verification"}
                        </Badge>
                      )}
                      {editing ? (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleUpdateProfile} disabled={isSubmittingProfile}>
                            {isSubmittingProfile ? (
                              <>
                                <LoadingSpinner size="sm" className="mr-2" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4 mr-2" />
                                Save
                              </>
                            )}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button size="sm" onClick={() => setEditing(true)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {editing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Company Name"
                        value={formData.company_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                      />
                      <Input
                        placeholder="Phone"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      />
                      <Input
                        placeholder="Website"
                        value={formData.website}
                        onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                      />
                      <Input
                        placeholder="Address"
                        value={formData.address}
                        onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      />
                      <Input
                        placeholder="City"
                        value={formData.city}
                        onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                      />
                      <Input
                        placeholder="State"
                        value={formData.state}
                        onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                      />
                      <Input
                        placeholder="Zip Code"
                        value={formData.zip_code}
                        onChange={(e) => setFormData(prev => ({ ...prev, zip_code: e.target.value }))}
                      />
                      <div className="md:col-span-2">
                        <Textarea
                          placeholder="Company Description"
                          value={formData.company_description}
                          onChange={(e) => setFormData(prev => ({ ...prev, company_description: e.target.value }))}
                        />
                      </div>
                    </div>
                  ) : companyProfile ? (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold">{companyProfile.company_name}</h3>
                        <p className="text-muted-foreground mt-1">{companyProfile.company_description}</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {companyProfile.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span>{companyProfile.phone}</span>
                          </div>
                        )}
                        {companyProfile.website && (
                          <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-muted-foreground" />
                            <a 
                              href={companyProfile.website.startsWith('http') ? companyProfile.website : `https://${companyProfile.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {companyProfile.website}
                            </a>
                          </div>
                        )}
                        {(companyProfile.address || companyProfile.city) && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>
                              {companyProfile.address && `${companyProfile.address}, `}
                              {companyProfile.city}, {companyProfile.state} {companyProfile.zip_code}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Building className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Company Profile</h3>
                      <p className="text-muted-foreground mb-4">Complete your company profile to start receiving leads.</p>
                      <Button onClick={() => setEditing(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Profile
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services">
              <Card>
                <CardHeader>
                  <CardTitle>Insurance Services</CardTitle>
                  <CardDescription>Select the types of insurance your company offers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {insuranceTypes && insuranceTypes.length > 0 ? (
                        insuranceTypes.map((type) => (
                          <label key={type.id} className="flex items-center space-x-2 cursor-pointer p-2 border rounded-md hover:bg-muted">
                            <input
                              type="checkbox"
                              checked={selectedTypes.includes(type.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedTypes(prev => [...prev, type.id])
                                } else {
                                  setSelectedTypes(prev => prev.filter(id => id !== type.id))
                                }
                              }}
                              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="text-sm font-medium">{type.name}</span>
                          </label>
                        ))
                      ) : (
                        <div className="col-span-3 text-center py-4 text-muted-foreground">
                          Loading insurance types...
                        </div>
                      )}
                    </div>
                    
                    <Button onClick={handleUpdateInsuranceTypes} disabled={isSubmittingServices}>
                      {isSubmittingServices ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          Updating...
                        </>
                      ) : (
                        'Update Services'
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="leads">
              <Card>
                <CardHeader>
                  <CardTitle>Lead Management</CardTitle>
                  <CardDescription>Manage consultation requests from potential clients</CardDescription>
                </CardHeader>
                <CardContent>
                  {leads.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Leads Yet</h3>
                      <p className="text-muted-foreground">
                        Complete your profile and get verified to start receiving consultation requests.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {leads.map((lead) => (
                        <div key={lead.id} className="border rounded-lg p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold">{lead.customer_name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {lead.customer_email}
                              </p>
                            </div>
                            
                            <Select 
                              value={lead.status} 
                              onValueChange={(value) => handleLeadStatusUpdate(lead.id, value)}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          {lead.insurance_types?.name && (
                            <p className="text-sm">
                              <span className="font-medium">Service Interest:</span> {lead.insurance_types.name}
                            </p>
                          )}

                          {lead.message && (
                            <p className="text-sm bg-muted p-3 rounded-md">{lead.message}</p>
                          )}
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <Badge className={getStatusColor(lead.status)}>
                              {lead.status}
                            </Badge>
                            <span>
                              Received {formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </>
  )
}

export default CompanyDashboard