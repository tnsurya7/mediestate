import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ContactForm from '@/components/ContactForm'

export const metadata: Metadata = {
  title: 'Services - Real Estate Solutions for Doctors',
  description: 'Comprehensive real estate services exclusively for medical professionals. Property investment, clinic setup, land packages, and financial assistance.',
  openGraph: {
    title: 'Services - Real Estate Solutions for Doctors | Medi Estate',
    description: 'Comprehensive real estate services exclusively for medical professionals.',
  },
}

const services = [
  {
    id: 'property-investment',
    title: 'Property Investment for Doctors',
    icon: '🏠',
    description: 'Specialized residential property investment solutions for medical professionals',
    features: [
      'Residential flats & villas near hospitals',
      'Legal verification and documentation',
      'First-home buyer advisory',
      'Investment property analysis',
      'Rental yield optimization',
      'Property management services'
    ]
  },
  {
    id: 'clinic-hospital',
    title: 'Clinic & Hospital Investment',
    icon: '🏥',
    description: 'Commercial real estate solutions for medical practice expansion',
    features: [
      'Clinic space setup and design',
      'Diagnostic center co-investment',
      'Commercial property near medical hubs',
      'Medical equipment financing',
      'Practice expansion planning',
      'Healthcare facility compliance'
    ]
  },
  {
    id: 'land-investment',
    title: 'Land Investment Packages',
    icon: '🌱',
    description: 'Approved land investments with high appreciation potential',
    features: [
      'DTCP / CMDA / RERA approved plots',
      'High-appreciation zones identification',
      'Group investment (5–20 doctors)',
      'Land development planning',
      'Future value assessment',
      'Legal clearance guarantee'
    ]
  },
  {
    id: 'nri-services',
    title: 'NRI Doctor Services',
    icon: '✈️',
    description: 'Specialized services for Non-Resident Indian medical professionals',
    features: [
      'Remote property management',
      'Investment advisory for NRIs',
      'Legal compliance for overseas investors',
      'Currency exchange guidance',
      'Tax optimization strategies',
      'Virtual property tours'
    ]
  },
  {
    id: 'financial-legal',
    title: 'Financial & Legal Help',
    icon: '📋',
    description: 'Complete financial and legal support for property transactions',
    features: [
      'Home loan processing',
      'Legal documentation support',
      'Property registration assistance',
      'Tax planning and advice',
      'Insurance guidance',
      'Investment structuring'
    ]
  },
  {
    id: 'loans-doctors',
    title: 'Loans for Doctors',
    icon: '💰',
    description: 'Specialized loan products designed for medical professionals',
    features: [
      'Doctor-specific home loans',
      'Practice expansion loans',
      'Equipment financing',
      'Working capital loans',
      'Professional loan schemes',
      'Competitive interest rates'
    ]
  }
]

export default function ServicesPage() {
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Real Estate Services for Medical Professionals
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                Comprehensive property investment solutions exclusively designed for doctors and medical professionals. Build wealth through strategic real estate investments.
              </p>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <div key={service.id} className="card">
                  <div className="p-8">
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-6">
                      <span className="text-3xl">{service.icon}</span>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      {service.title}
                    </h3>
                    
                    <p className="text-gray-600 mb-6">
                      {service.description}
                    </p>
                    
                    <ul className="space-y-2 mb-6">
                      {service.features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-gray-700 text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <a href="/contact" className="btn-primary w-full">
                      Get Consultation
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Our Services */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Medical Professionals Choose Us
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We understand the unique financial needs and busy schedules of medical professionals
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Doctor-Focused</h3>
                <p className="text-gray-600 text-sm">Services exclusively designed for medical professionals</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Verified Legal</h3>
                <p className="text-gray-600 text-sm">Complete legal verification and documentation</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8 5a1 1 0 100 2h5.586l-1.293 1.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L13.586 5H8zM12 15a1 1 0 100-2H6.414l1.293-1.293a1 1 0 10-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L6.414 15H12z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Group Benefits</h3>
                <p className="text-gray-600 text-sm">Special discounts for group investments</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Transparent</h3>
                <p className="text-gray-600 text-sm">Ethical and transparent business practices</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="text-white">
                <h2 className="text-3xl font-bold mb-6">
                  Ready to Start Your Real Estate Journey?
                </h2>
                <p className="text-xl text-primary-100 mb-8">
                  Get personalized consultation and discover the best investment opportunities for medical professionals.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a href="tel:+919003252500" className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-6 rounded-lg transition-colors duration-200 text-center">
                    Call +91 9003252500
                  </a>
                  <a href="https://wa.me/919003252500" className="bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 text-center">
                    WhatsApp Now
                  </a>
                </div>
              </div>
              
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}