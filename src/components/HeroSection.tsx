import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Play, Shield, Zap, Users, Award } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroImage from '@/assets/hero-image.jpg'

const HeroSection = () => {
  return (
    <section className="hero-container">
      <div className="container relative z-10 flex flex-col lg:flex-row items-center justify-between min-h-[90vh] px-4 py-16 lg:py-20">
        
        {/* Left Content */}
        <div className="flex-1 text-center lg:text-left mb-12 lg:mb-0 lg:pr-12 animate-slide-in-up">
          <Badge variant="secondary" className="mb-6 glass">
            <Zap className="w-4 h-4 mr-2" />
            AI-Powered Insurance Guidance
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 leading-tight">
            Find Your Perfect 
            <span className="block text-white bg-gradient-accent bg-clip-text text-transparent">Insurance Match</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto lg:mx-0">
            Connect with top-rated insurance companies through our intelligent AI platform. 
            Get personalized recommendations, expert guidance, and instant quotes.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-6 mb-12">
            <Button 
              asChild
              variant="accent" 
              size="xl" 
              className="w-full sm:w-auto cta-button bg-gradient-primary hover:shadow-large transition-all duration-300 hover:scale-105"
            >
              <Link to="/auth">
                Start Your Journey
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button 
              variant="glass" 
              size="lg" 
              className="w-full sm:w-auto transition-all duration-300 hover:scale-105"
              onClick={() => {
                const demoSection = document.getElementById('features');
                demoSection?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Play className="w-5 h-5 mr-2" />
              Watch Demo
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start space-x-8 text-white/80 text-sm">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>100% Secure</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>50,000+ Users</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="w-4 h-4" />
              <span>Industry Leading</span>
            </div>
          </div>
        </div>

        {/* Right Content - Hero Image */}
        <div className="flex-1 relative animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="relative rounded-2xl overflow-hidden shadow-large animate-pulse-glow">
            <img 
              src={heroImage} 
              alt="Insurance AI Dashboard" 
              className="w-full h-auto object-cover"
            />
            {/* Floating Elements */}
            <div className="absolute top-4 right-4 glass rounded-xl p-4 animate-float">
              <div className="flex items-center space-x-2 text-sm font-medium">
                <div className="w-3 h-3 rounded-full bg-secondary animate-pulse"></div>
                <span className="text-foreground">AI Active</span>
              </div>
            </div>
            
            <div className="absolute bottom-4 left-4 glass rounded-xl p-4 animate-float" style={{ animationDelay: '1s' }}>
              <div className="text-sm font-medium text-foreground">
                <div className="text-2xl font-bold text-primary">98%</div>
                <div className="text-muted-foreground">Match Accuracy</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection