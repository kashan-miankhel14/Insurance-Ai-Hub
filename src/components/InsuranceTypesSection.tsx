import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, TrendingUp } from 'lucide-react'
import healthIcon from '@/assets/health-insurance-icon.png'
import autoIcon from '@/assets/auto-insurance-icon.png'
import homeIcon from '@/assets/home-insurance-icon.png'
import lifeIcon from '@/assets/life-insurance-icon.png'

const insuranceTypes = [
  {
    id: 1,
    name: 'Health Insurance',
    description: 'Comprehensive medical coverage for you and your family',
    icon: healthIcon,
    companies: 150,
    avgSavings: '$1,200',
    popular: true
  },
  {
    id: 2,
    name: 'Auto Insurance',
    description: 'Protect your vehicle with competitive auto insurance rates',
    icon: autoIcon,
    companies: 89,
    avgSavings: '$800',
    popular: true
  },
  {
    id: 3,
    name: 'Home Insurance',
    description: 'Safeguard your home and belongings with trusted providers',
    icon: homeIcon,
    companies: 67,
    avgSavings: '$600',
    popular: false
  },
  {
    id: 4,
    name: 'Life Insurance',
    description: 'Secure your familys financial future with life coverage',
    icon: lifeIcon,
    companies: 45,
    avgSavings: '$400',
    popular: false
  }
]

const InsuranceTypesSection = () => {
  return (
    <section className="py-20 bg-gradient-subtle" id="insurance-types">
      <div className="container max-w-screen-xl px-4">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <TrendingUp className="w-4 h-4 mr-2" />
            Popular Insurance Types
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Find the Right 
            <span className="text-gradient-primary"> Insurance Coverage</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Discover comprehensive insurance solutions tailored to your needs. 
            Our AI matches you with the best providers and rates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {insuranceTypes.map((type) => (
            <Card key={type.id} className="insurance-card group cursor-pointer">
              <CardHeader className="text-center pb-4">
                <div className="relative mx-auto mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-primary p-3 shadow-medium group-hover:shadow-large transition-smooth">
                    <img 
                      src={type.icon} 
                      alt={`${type.name} icon`}
                      className="w-full h-full object-contain filter brightness-0 invert"
                    />
                  </div>
                  {type.popular && (
                    <Badge variant="accent" className="absolute -top-2 -right-2 text-xs">
                      Popular
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl font-semibold text-foreground group-hover:text-primary transition-smooth">
                  {type.name}
                </CardTitle>
              </CardHeader>
              
              <CardContent className="text-center">
                <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
                  {type.description}
                </p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Companies</span>
                    <span className="font-semibold text-foreground">{type.companies}+</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Avg. Savings</span>
                    <span className="font-semibold text-secondary">{type.avgSavings}/year</span>
                  </div>
                </div>

                <div className="flex items-center justify-center text-primary text-sm font-medium group-hover:text-primary-dark transition-smooth">
                  <span>Explore Options</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-smooth" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default InsuranceTypesSection