import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Brain, Users, Shield, Zap, Search, MessageSquare } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Matching',
    description: 'Our advanced AI analyzes your needs and matches you with the best insurance providers instantly.',
    color: 'text-primary'
  },
  {
    icon: Shield,
    title: 'Trusted Partners',
    description: 'Connect with verified, top-rated insurance companies with proven track records.',
    color: 'text-secondary'
  },
  {
    icon: Search,
    title: 'Smart Search',
    description: 'Advanced filters and intelligent search help you find exactly what you need.',
    color: 'text-accent'
  },
  {
    icon: MessageSquare,
    title: 'Expert Q&A',
    description: 'Get answers from insurance experts and community members in our Q&A section.',
    color: 'text-primary'
  },
  {
    icon: Users,
    title: 'Community Driven',
    description: 'Join thousands of users sharing insights and experiences about insurance.',
    color: 'text-secondary'
  },
  {
    icon: Zap,
    title: 'Instant Quotes',
    description: 'Get personalized insurance quotes in seconds, not hours or days.',
    color: 'text-accent'
  }
]

const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 bg-background">
      <div className="container max-w-screen-xl px-4">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <Zap className="w-4 h-4 mr-2" />
            Why Choose Us
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Smart Insurance
            <span className="text-gradient-primary"> Solutions</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Experience the future of insurance with our AI-driven platform that puts you first.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="card-hover border-border/50 glass animate-slide-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-subtle flex items-center justify-center shadow-medium">
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </div>
                <CardTitle className="text-xl font-semibold text-foreground">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection