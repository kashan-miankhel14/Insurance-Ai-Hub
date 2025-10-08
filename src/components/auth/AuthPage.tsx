import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Shield, Building, User, Mail, Lock, Phone, Globe, MapPin } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/hooks/use-toast'
import { motion } from 'framer-motion'
import { LoadingSpinner } from '@/components/ui/loading'

const AuthPage = () => {
  const { signUp, signIn } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  })

  const [userSignupForm, setUserSignupForm] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'user'
  })

  const [companySignupForm, setCompanySignupForm] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: '',
    company_description: '',
    phone: '',
    website: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    role: 'company'
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await signIn(loginForm.email, loginForm.password)
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message
      })
    } else {
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in."
      })
      navigate('/')
    }
    setLoading(false)
  }

  const handleUserSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await signUp(userSignupForm.email, userSignupForm.password, userSignupForm)
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: error.message
      })
    } else {
      toast({
        title: "Account Created!",
        description: "Please check your email to verify your account."
      })
    }
    setLoading(false)
  }

  const handleCompanySignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await signUp(companySignupForm.email, companySignupForm.password, companySignupForm)
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: error.message
      })
    } else {
      toast({
        title: "Company Account Created!",
        description: "Please check your email to verify your account. Your company will need admin approval."
      })
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-2xl"
      >
        <Card className="glass border-primary/20 shadow-large">
          <CardHeader className="text-center">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <CardTitle className="flex items-center justify-center gap-2 text-2xl">
                <motion.div
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.6, type: "spring" }}
                >
                  <Shield className="w-6 h-6 text-primary" />
                </motion.div>
                Insurance AI Hub
              </CardTitle>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              <CardDescription>
                Join our platform to connect with insurance providers and get expert guidance
              </CardDescription>
            </motion.div>
          </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="login" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Login
              </TabsTrigger>
              <TabsTrigger value="user-signup" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Sign Up
              </TabsTrigger>
              <TabsTrigger value="company-signup" className="flex items-center gap-2">
                <Building className="w-4 h-4" />
                Company
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      className="pl-10"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      className="pl-10"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="user-signup">
              <form onSubmit={handleUserSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="user-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="user-name"
                      placeholder="Enter your full name"
                      className="pl-10"
                      value={userSignupForm.full_name}
                      onChange={(e) => setUserSignupForm({ ...userSignupForm, full_name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="user-email"
                      type="email"
                      placeholder="Enter your email"
                      className="pl-10"
                      value={userSignupForm.email}
                      onChange={(e) => setUserSignupForm({ ...userSignupForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="user-password"
                      type="password"
                      placeholder="Create a password"
                      className="pl-10"
                      value={userSignupForm.password}
                      onChange={(e) => setUserSignupForm({ ...userSignupForm, password: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="company-signup">
              <form onSubmit={handleCompanySignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company-contact-name">Contact Name</Label>
                    <Input
                      id="company-contact-name"
                      placeholder="Your full name"
                      value={companySignupForm.full_name}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, full_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-name">Company Name</Label>
                    <Input
                      id="company-name"
                      placeholder="Company name"
                      value={companySignupForm.company_name}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, company_name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="company-email">Business Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="company-email"
                      type="email"
                      placeholder="company@example.com"
                      className="pl-10"
                      value={companySignupForm.email}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="company-password"
                      type="password"
                      placeholder="Create a password"
                      className="pl-10"
                      value={companySignupForm.password}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-description">Company Description</Label>
                  <Textarea
                    id="company-description"
                    placeholder="Brief description of your insurance services"
                    value={companySignupForm.company_description}
                    onChange={(e) => setCompanySignupForm({ ...companySignupForm, company_description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company-phone">Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="company-phone"
                        placeholder="Business phone"
                        className="pl-10"
                        value={companySignupForm.phone}
                        onChange={(e) => setCompanySignupForm({ ...companySignupForm, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-website">Website</Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="company-website"
                        placeholder="www.company.com"
                        className="pl-10"
                        value={companySignupForm.website}
                        onChange={(e) => setCompanySignupForm({ ...companySignupForm, website: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="company-address"
                      placeholder="Street address"
                      className="pl-10"
                      value={companySignupForm.address}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company-city">City</Label>
                    <Input
                      id="company-city"
                      placeholder="City"
                      value={companySignupForm.city}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-state">State</Label>
                    <Input
                      id="company-state"
                      placeholder="State"
                      value={companySignupForm.state}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, state: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-zip">ZIP Code</Label>
                    <Input
                      id="company-zip"
                      placeholder="ZIP"
                      value={companySignupForm.zip_code}
                      onChange={(e) => setCompanySignupForm({ ...companySignupForm, zip_code: e.target.value })}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Creating Company Account...
                    </>
                  ) : (
                    "Create Company Account"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

export default AuthPage