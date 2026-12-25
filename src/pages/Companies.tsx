import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Building, MapPin, Phone, Globe, Shield, Search, Filter } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { LoadingSpinner, LoadingCard } from '@/components/ui/loading'
import { motion } from 'framer-motion'

interface Company {
  id: string
  company_name: string
  company_description: string
  company_logo_url: string
  phone: string
  website: string
  address: string
  city: string
  state: string
  zip_code: string
  status: string // <-- Add status to the interface
  created_at: string
  company_insurance_types: {
    insurance_types: {
      id: string
      name: string
    }
  }[]
}

interface InsuranceType {
  id: string
  name: string
}

const Companies = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [companies, setCompanies] = useState<Company[]>([])
  const [insuranceTypes, setInsuranceTypes] = useState<InsuranceType[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedInsuranceType, setSelectedInsuranceType] = useState<string>('all')
  const [selectedState, setSelectedState] = useState<string>('all')
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [quoteName, setQuoteName] = useState('')
  const [quoteEmail, setQuoteEmail] = useState('')
  const [quoteMessage, setQuoteMessage] = useState('')
  const [quoteInsuranceType, setQuoteInsuranceType] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (user) {
      setQuoteName(user.user_metadata?.full_name || '')
      setQuoteEmail(user.email || '')
    }
  }, [user])

  useEffect(() => {
    fetchCompanies()
    fetchInsuranceTypes()
  }, [])

  const fetchInsuranceTypes = async () => {
    const { data } = await supabase
      .from('insurance_types')
      .select('*')
      .order('name')
    
    if (data) setInsuranceTypes(data)
  }

  const fetchCompanies = async () => {
    setLoading(true)
    let query = supabase
      .from('company_profiles')
      .select(`
        *,
        company_insurance_types (
          insurance_types (
            id,
            name
          )
        )
      `)
      .eq('status', 'approved') // <-- Use status 'approved' instead of 'is_verified'

    if (searchTerm) {
      query = query.or(`company_name.ilike.%${searchTerm}%,company_description.ilike.%${searchTerm}%`)
    }

    if (selectedState && selectedState !== 'all') {
      query = query.eq('state', selectedState)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch companies"
      })
    } else {
      let filteredData = data || []
      
      if (selectedInsuranceType && selectedInsuranceType !== 'all') {
        filteredData = filteredData.filter(company =>
          company.company_insurance_types.some(cit =>
            cit.insurance_types?.id === selectedInsuranceType
          )
        )
      }
      
      setCompanies(filteredData)
    }
    setLoading(false)
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchCompanies()
    }, 300)
    return () => clearTimeout(timeoutId)
  }, [searchTerm, selectedInsuranceType, selectedState])

  const handleOpenModal = (company: Company) => {
    setSelectedCompany(company)
    setIsModalOpen(true)
    // Reset fields
    setQuoteMessage('')
    setQuoteInsuranceType('')
    if (user) {
      setQuoteName(user.user_metadata?.full_name || '')
      setQuoteEmail(user.email || '')
    } else {
      setQuoteName('')
      setQuoteEmail('')
    }
  }

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCompany) return

    setIsSubmitting(true)

    const { error } = await supabase.from('leads').insert({
      customer_name: quoteName,
      customer_email: quoteEmail,
      message: quoteMessage,
      company_id: selectedCompany.id,
      user_id: user?.id || null,
      insurance_type_id: quoteInsuranceType || null,
    })

    if (error) {
      toast({
        variant: "destructive",
        title: "Error submitting quote",
        description: error.message,
      })
    } else {
      toast({
        title: "Quote Request Sent!",
        description: `Your request has been sent to ${selectedCompany.company_name}.`,
      })
      setIsModalOpen(false)
    }
    setIsSubmitting(false)
  }

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Insurance Companies</h1>
          <p className="text-muted-foreground mb-6">
            Find verified insurance providers that match your needs
          </p>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search companies..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={selectedInsuranceType} onValueChange={setSelectedInsuranceType}>
              <SelectTrigger>
                <SelectValue placeholder="Insurance Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {insuranceTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedState} onValueChange={setSelectedState}>
              <SelectTrigger>
                <SelectValue placeholder="State" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                <SelectItem value="CA">California</SelectItem>
                <SelectItem value="NY">New York</SelectItem>
                <SelectItem value="TX">Texas</SelectItem>
                <SelectItem value="FL">Florida</SelectItem>
                {/* Add more states as needed */}
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('')
                setSelectedInsuranceType('all')
                setSelectedState('all')
              }}
            >
              <Filter className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <LoadingCard key={i} className="h-64" />
              ))}
            </div>
          </div>
        ) : companies.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Building className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Companies Found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search criteria or check back later for new companies.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company, index) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Card className="hover:shadow-large transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Building className="w-5 h-5 text-primary" />
                        {company.company_name}
                        {company.status === 'approved' && (
                          <Badge variant="default" className="flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            Verified
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {company.company_description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Insurance Types */}
                  <div className="flex flex-wrap gap-1">
                    {company.company_insurance_types.map((cit, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {cit.insurance_types?.name}
                      </Badge>
                    ))}
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {company.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{company.address}, {company.city}, {company.state} {company.zip_code}</span>
                      </div>
                    )}
                    {company.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <span>{company.phone}</span>
                      </div>
                    )}
                    {company.website && (
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        <a 
                          href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {company.website}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Each company gets its own Dialog for quote requests */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        Get a Quote
                  </Button>
                    </DialogTrigger>
                    <GetQuoteModal company={company} />
                  </Dialog>
                </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}

// Create a dedicated component for the modal to encapsulate its state and logic
const GetQuoteModal = ({ company }: { company: Company }) => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [quoteName, setQuoteName] = useState(user?.user_metadata?.full_name || '')
  const [quoteEmail, setQuoteEmail] = useState(user?.email || '')
  const [quoteMessage, setQuoteMessage] = useState('')
  const [quoteInsuranceType, setQuoteInsuranceType] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const { error } = await supabase.from('leads').insert({
        customer_name: quoteName,
        customer_email: quoteEmail,
        message: quoteMessage,
        company_id: company.id,
        user_id: user?.id || null,
        insurance_type_id: quoteInsuranceType || null,
      })

      if (error) {
        // Let the catch block handle it
        throw error
      }

      toast({
        title: "Quote Request Sent!",
        description: `Your request has been sent to ${company.company_name}.`,
      })
      setIsModalOpen(false) // This will now correctly close its own dialog
    } catch (error: unknown) {
      console.error("Lead submission error:", error)
      toast({
        variant: "destructive",
        title: "Error submitting quote",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Get a Quote from {company.company_name}</DialogTitle>
        <DialogDescription>
          Fill out the form below and a representative will contact you shortly.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleQuoteSubmit}>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor={`name-${company.id}`} className="text-right">
              Name
            </Label>
            <Input
              id={`name-${company.id}`}
              value={quoteName}
              onChange={(e) => setQuoteName(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor={`email-${company.id}`} className="text-right">
              Email
            </Label>
            <Input
              id={`email-${company.id}`}
              type="email"
              value={quoteEmail}
              onChange={(e) => setQuoteEmail(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor={`insuranceType-${company.id}`} className="text-right">
              Insurance Type
            </Label>
            <Select value={quoteInsuranceType} onValueChange={setQuoteInsuranceType}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {company.company_insurance_types.map((cit) => (
                  <SelectItem key={cit.insurance_types.id} value={cit.insurance_types.id}>
                    {cit.insurance_types.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor={`message-${company.id}`} className="text-right">
              Message
            </Label>
            <Textarea
              id={`message-${company.id}`}
              placeholder="Tell them a bit about your needs..."
              value={quoteMessage}
              onChange={(e) => setQuoteMessage(e.target.value)}
              className="col-span-3"
            />
          </div>
    </div>
        <DialogFooter>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Sending...
              </>
            ) : (
              'Send Request'
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}

export default Companies
