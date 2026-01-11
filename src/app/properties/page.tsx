import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Properties - Find Your Dream Home',
  description: 'Browse our extensive collection of premium properties including luxury homes, apartments, and commercial spaces.',
  openGraph: {
    title: 'Properties - Find Your Dream Home | Medi Estate',
    description: 'Browse our extensive collection of premium properties including luxury homes, apartments, and commercial spaces.',
  },
}

// Mock property data - in production, this would come from your database
const properties = [
  {
    id: 'villa-1',
    title: 'Luxury Modern Villa',
    location: 'Beverly Hills, CA',
    price: 2500000,
    bedrooms: 5,
    bathrooms: 4,
    area: 4500,
    type: 'Villa',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop',
    featured: true
  },
  {
    id: 'apartment-1',
    title: 'Downtown Penthouse',
    location: 'Manhattan, NY',
    price: 3200000,
    bedrooms: 3,
    bathrooms: 3,
    area: 2800,
    type: 'Apartment',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop',
    featured: true
  },
  {
    id: 'house-1',
    title: 'Family Suburban Home',
    location: 'Austin, TX',
    price: 850000,
    bedrooms: 4,
    bathrooms: 3,
    area: 3200,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&h=400&fit=crop',
    featured: false
  },
  {
    id: 'condo-1',
    title: 'Waterfront Condo',
    location: 'Miami, FL',
    price: 1200000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1800,
    type: 'Condo',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop',
    featured: false
  },
  {
    id: 'villa-2',
    title: 'Mediterranean Estate',
    location: 'Malibu, CA',
    price: 4800000,
    bedrooms: 6,
    bathrooms: 5,
    area: 6200,
    type: 'Villa',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&h=400&fit=crop',
    featured: true
  },
  {
    id: 'townhouse-1',
    title: 'Historic Townhouse',
    location: 'Boston, MA',
    price: 1800000,
    bedrooms: 4,
    bathrooms: 3,
    area: 2900,
    type: 'Townhouse',
    image: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=600&h=400&fit=crop',
    featured: false
  }
]

export default function PropertiesPage() {
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Discover Premium Properties
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                Browse our curated selection of luxury homes, apartments, and investment properties in prime locations.
              </p>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select className="input-field">
                  <option value="">Property Type</option>
                  <option value="villa">Villa</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="condo">Condo</option>
                  <option value="townhouse">Townhouse</option>
                </select>
                
                <select className="input-field">
                  <option value="">Location</option>
                  <option value="beverly-hills">Beverly Hills, CA</option>
                  <option value="manhattan">Manhattan, NY</option>
                  <option value="austin">Austin, TX</option>
                  <option value="miami">Miami, FL</option>
                  <option value="malibu">Malibu, CA</option>
                  <option value="boston">Boston, MA</option>
                </select>
                
                <select className="input-field">
                  <option value="">Price Range</option>
                  <option value="0-1000000">Under $1M</option>
                  <option value="1000000-2000000">$1M - $2M</option>
                  <option value="2000000-5000000">$2M - $5M</option>
                  <option value="5000000+">Over $5M</option>
                </select>
                
                <button className="btn-primary">
                  Search Properties
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Properties Grid */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map((property) => (
                <div key={property.id} className="card group">
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={property.image}
                      alt={property.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    {property.featured && (
                      <div className="absolute top-4 left-4 bg-primary-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Featured
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-gray-900">
                      {property.type}
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {property.title}
                    </h3>
                    <p className="text-gray-600 mb-4 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      {property.location}
                    </p>
                    
                    <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
                      <span>{property.bedrooms} bed</span>
                      <span>{property.bathrooms} bath</span>
                      <span>{property.area.toLocaleString()} sqft</span>
                    </div>
                    
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-2xl font-bold text-primary-600">
                        ${property.price.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="flex gap-2">
                      <Link 
                        href={`/properties/${property.id}`}
                        className="btn-primary flex-1 text-center"
                      >
                        View Details
                      </Link>
                      <button className="btn-secondary px-4">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More */}
            <div className="text-center mt-12">
              <button className="btn-secondary">
                Load More Properties
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}