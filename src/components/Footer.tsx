import { Shield, Twitter, Linkedin, Github, Mail, Phone, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Footer = () => {
  return (
    <footer className="bg-muted-dark text-white pt-16 pb-8">
      <div className="container max-w-screen-xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-6">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-primary shadow-glow">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">Insurance AI Hub</span>
            </div>
            <p className="text-white/80 mb-6 leading-relaxed">
              Revolutionizing insurance with AI-powered guidance. 
              Connect with trusted providers and make informed decisions.
            </p>
            <div className="flex space-x-4">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Twitter className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Linkedin className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Github className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {[
                'Find Insurance',
                'Compare Quotes',
                'AI Guide',
                'Blog',
                'Q&A Community',
                'Company Directory'
              ].map((link) => (
                <li key={link}>
                  <a href="#" className="text-white/70 hover:text-white transition-smooth text-sm">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Insurance Types */}
          <div>
            <h3 className="font-semibold mb-6">Insurance Types</h3>
            <ul className="space-y-3">
              {[
                'Health Insurance',
                'Auto Insurance',
                'Home Insurance',
                'Life Insurance',
                'Business Insurance',
                'Travel Insurance'
              ].map((type) => (
                <li key={type}>
                  <a href="#" className="text-white/70 hover:text-white transition-smooth text-sm">
                    {type}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-6">Contact Us</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-white/70">support@insuranceaihub.com</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-white/70">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-white/70">San Francisco, CA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <p className="text-white/60 text-sm">
              © 2024 Insurance AI Hub. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-sm">
              <a href="#" className="text-white/60 hover:text-white transition-smooth">
                Privacy Policy
              </a>
              <a href="#" className="text-white/60 hover:text-white transition-smooth">
                Terms of Service
              </a>
              <a href="#" className="text-white/60 hover:text-white transition-smooth">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer