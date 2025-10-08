import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Phone, Mail, MessageSquare, Building2, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface Company {
  id: string;
  company_name: string;
}

interface InsuranceType {
  id: string;
  name: string;
  description: string;
}

interface LeadFormProps {
  companyId?: string;
  insuranceTypeId?: string;
  onSuccess?: () => void;
}

const LeadForm: React.FC<LeadFormProps> = ({ companyId, insuranceTypeId, onSuccess }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [insuranceTypes, setInsuranceTypes] = useState<InsuranceType[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    company_id: companyId || '',
    insurance_type_id: insuranceTypeId || '',
    inquiry_type: '',
    message: '',
    contact_phone: '',
    preferred_contact_time: ''
  });

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchCompanies();
    fetchInsuranceTypes();
  }, []);

  const fetchCompanies = async () => {
    try {
      const { data, error } = await supabase
        .from('company_profiles')
        .select('id, company_name')
        .eq('is_verified', true)
        .order('company_name');

      if (error) throw error;
      setCompanies(data || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchInsuranceTypes = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_types')
        .select('*')
        .order('name');

      if (error) throw error;
      setInsuranceTypes(data || []);
    } catch (error) {
      console.error('Error fetching insurance types:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to submit an inquiry",
        variant: "destructive"
      });
      return;
    }

    if (!formData.company_id || !formData.insurance_type_id || !formData.inquiry_type || !formData.message) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('leads')
        .insert({
          user_id: user.id,
          company_id: formData.company_id,
          insurance_type_id: formData.insurance_type_id,
          inquiry_type: formData.inquiry_type,
          message: formData.message,
          contact_phone: formData.contact_phone || null,
          preferred_contact_time: formData.preferred_contact_time || null
        });

      if (error) throw error;

      toast({
        title: "Inquiry submitted successfully",
        description: "A company representative will contact you soon"
      });

      // Reset form
      setFormData({
        company_id: companyId || '',
        insurance_type_id: insuranceTypeId || '',
        inquiry_type: '',
        message: '',
        contact_phone: '',
        preferred_contact_time: ''
      });

      onSuccess?.();

    } catch (error) {
      console.error('Error submitting lead:', error);
      toast({
        title: "Error",
        description: "Failed to submit inquiry. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Get Insurance Quote
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company Selection */}
          <div className="space-y-2">
            <Label htmlFor="company">Insurance Company *</Label>
            <Select 
              value={formData.company_id}
              onValueChange={(value) => handleInputChange('company_id', value)}
              disabled={!!companyId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an insurance company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      {company.company_name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Insurance Type */}
          <div className="space-y-2">
            <Label htmlFor="insurance_type">Insurance Type *</Label>
            <Select 
              value={formData.insurance_type_id}
              onValueChange={(value) => handleInputChange('insurance_type_id', value)}
              disabled={!!insuranceTypeId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select insurance type" />
              </SelectTrigger>
              <SelectContent>
                {insuranceTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Inquiry Type */}
          <div className="space-y-2">
            <Label htmlFor="inquiry_type">Inquiry Type *</Label>
            <Select 
              value={formData.inquiry_type}
              onValueChange={(value) => handleInputChange('inquiry_type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="What are you looking for?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="quote">Get a Quote</SelectItem>
                <SelectItem value="information">General Information</SelectItem>
                <SelectItem value="claim">File a Claim</SelectItem>
                <SelectItem value="renewal">Policy Renewal</SelectItem>
                <SelectItem value="modification">Policy Modification</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              placeholder="Please describe your insurance needs, coverage requirements, or any specific questions you have..."
              className="min-h-24"
              required
            />
          </div>

          {/* Contact Phone */}
          <div className="space-y-2">
            <Label htmlFor="contact_phone">Phone Number (Optional)</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="contact_phone"
                type="tel"
                value={formData.contact_phone}
                onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                placeholder="Your phone number"
                className="pl-10"
              />
            </div>
          </div>

          {/* Preferred Contact Time */}
          <div className="space-y-2">
            <Label htmlFor="preferred_contact_time">Preferred Contact Time (Optional)</Label>
            <Select 
              value={formData.preferred_contact_time}
              onValueChange={(value) => handleInputChange('preferred_contact_time', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="When would you like to be contacted?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Morning (9 AM - 12 PM)</SelectItem>
                <SelectItem value="afternoon">Afternoon (12 PM - 5 PM)</SelectItem>
                <SelectItem value="evening">Evening (5 PM - 8 PM)</SelectItem>
                <SelectItem value="anytime">Anytime</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Submitting...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Submit Inquiry
              </>
            )}
          </Button>

          {!user && (
            <p className="text-sm text-muted-foreground text-center">
              Please log in to submit an insurance inquiry
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default LeadForm;