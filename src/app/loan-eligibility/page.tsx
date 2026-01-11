import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ContactForm from '@/components/ContactForm'

export const metadata: Metadata = {
  title: 'Loan Eligibility - Home Loans & MSME Loans for Doctors',
  description: 'Check loan eligibility for doctors and medical professionals. Home loans, MSME loans, and practice expansion financing with competitive rates.',
  openGraph: {
    title: 'Loan Eligibility - Home Loans & MSME Loans for Doctors | Medi Estate',
    description: 'Check loan eligibility for doctors and medical professionals. Competitive rates and specialized loan products.',
  },
}

export default function LoanEligibilityPage() {
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-white">
        {/* Hero Section */}
        <section className="py-16 bg-gradient-to-br from-primary-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Loan Eligibility for Medical Professionals
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Specialized loan products designed for doctors with competitive interest rates and flexible terms. Check your eligibility and get pre-approved today.
              </p>
            </div>
          </div>
        </section>

        {/* Home Loan Eligibility */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Home Loan Eligibility for Doctors
              </h2>
              <p className="text-lg text-gray-700 mb-6">
                Medical professionals enjoy special privileges and preferential rates from leading banks and financial institutions.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Lowest Interest Rate</h4>
                <p className="text-gray-600 text-sm">Starting from 8.5% per annum for qualified medical professionals</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Fast Processing</h4>
                <p className="text-gray-600 text-sm">Quick approval within 7-10 working days with minimal documentation</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Long Tenure Repayment</h4>
                <p className="text-gray-600 text-sm">Flexible repayment tenure up to 30 years with EMI options</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Less Documents</h4>
                <p className="text-gray-600 text-sm">Minimal documentation required for medical professionals</p>
              </div>
            </div>
            
            <div className="text-center mt-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <div className="bg-primary-50 p-6 rounded-xl">
                  <h4 className="font-semibold text-gray-900 mb-2">PAN India Service Available</h4>
                  <p className="text-gray-600 text-sm">We provide loan services across all major cities in India</p>
                </div>
                <div className="bg-primary-50 p-6 rounded-xl">
                  <h4 className="font-semibold text-gray-900 mb-2">Access to All National, Private, NBFC and Private Funders</h4>
                  <p className="text-gray-600 text-sm">Wide network of lenders for best rates and terms</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Advantages */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Our Advantages for Medical Professionals
              </h2>
              <p className="text-xl text-gray-600">
                Why doctors choose us for their financing needs
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-white p-6 rounded-xl text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🏥</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Medical Professional Focus</h3>
                <p className="text-gray-600 text-sm">Specialized understanding of doctor's income patterns and financial needs</p>
              </div>

              <div className="bg-white p-6 rounded-xl text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💰</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Competitive Rates</h3>
                <p className="text-gray-600 text-sm">Best-in-market interest rates and processing fees for medical professionals</p>
              </div>

              <div className="bg-white p-6 rounded-xl text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Processing</h3>
                <p className="text-gray-600 text-sm">Fast-track approval process designed for busy medical professionals</p>
              </div>

              <div className="bg-white p-6 rounded-xl text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📋</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Minimal Documentation</h3>
                <p className="text-gray-600 text-sm">Streamlined documentation process with digital verification</p>
              </div>
            </div>
          </div>
        </section>

        {/* MSME Loans for Doctors */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                MSME Loans for Doctors
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                MSME Loans to Doctors are specialized loan products offered under the Micro, Small and Medium Enterprises (MSME) category to help doctors set up or expand their clinics, diagnostic centers, or hospitals, or purchase medical equipment. These loans are typically tailored for qualified medical professionals (MBBS, BDS, etc.) who run their own medical practices or healthcare-related businesses.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
              <div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-6">✅ Key Features</h3>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feature</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Loan Type</td>
                        <td className="px-6 py-4 text-gray-600">Term loan, working capital loan, overdraft, equipment financing</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Loan Amount</td>
                        <td className="px-6 py-4 text-gray-600">₹50,000 to ₹2 crore or more (depending on lender & business size)</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Collateral</td>
                        <td className="px-6 py-4 text-gray-600">Often collateral-free under CGTMSE scheme for eligible cases</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Interest Rate</td>
                        <td className="px-6 py-4 text-gray-600">7% to 14% p.a. (varies by lender, borrower profile, and credit score)</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Repayment Tenure</td>
                        <td className="px-6 py-4 text-gray-600">1 to 7 years (may vary)</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Processing Time</td>
                        <td className="px-6 py-4 text-gray-600">3–15 working days</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Schemes Available</td>
                        <td className="px-6 py-4 text-gray-600">Stand-Up India, PMEGP, CGTMSE, Mudra (for smaller clinics)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-6">🩺 Common Use-Cases</h3>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-green-500 mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <h4 className="font-semibold text-gray-900">Setting up a clinic, polyclinic, or nursing home</h4>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-green-500 mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <h4 className="font-semibold text-gray-900">Buying or leasing medical equipment (MRI, CT, dental chairs, etc.)</h4>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-green-500 mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <h4 className="font-semibold text-gray-900">Expanding or renovating medical practice infrastructure</h4>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-green-500 mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <h4 className="font-semibold text-gray-900">Managing working capital needs</h4>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-green-500 mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <h4 className="font-semibold text-gray-900">Hiring and paying medical or administrative staff</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Top Lenders */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                🏦 Top Lenders Offering MSME Loans
              </h2>
              <p className="text-xl text-gray-600">
                We work with leading banks and financial institutions
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-blue-600">SIDBI</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">SIDBI</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">Focused MSME loans, including medical professionals</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-red-600">HDFC</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">HDFC Bank</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">Doctor Loan up to ₹75 lakh, collateral-free</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-orange-600">ICICI</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">ICICI Bank</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">Business loans for doctors, both secured and unsecured</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-green-600">BAJAJ</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Bajaj Finserv</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">Quick disbursal doctor loans, minimal documentation</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-purple-600">AXIS</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Axis Bank</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">SME loans for doctors up to ₹50 lakh</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-indigo-600">IDFC</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">IDFC First Bank</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">Business loans for medical professionals</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm md:col-span-2 lg:col-span-1">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-sm font-bold text-blue-600">SBI</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">SBI</h3>
                </div>
                <p className="text-gray-600 text-sm text-center">Doctor Plus Scheme – for equipment, working capital</p>
              </div>
            </div>
          </div>
        </section>

        {/* Eligibility Criteria */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  📄 Eligibility Criteria
                </h2>
                
                <div className="space-y-6">
                  <div className="bg-blue-50 p-6 rounded-xl">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">For MSME Loans</h4>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Qualified medical professional (MBBS, BDS, BHMS, BAMS, etc.)</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Age: 25–65 years</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Minimum experience: 1–3 years (varies by lender)</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Valid registration with MCI/DCI or equivalent</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Running or planning to start a healthcare practice</span>
                      </li>
                    </ul>
                  </div>
                  
                  <div className="bg-green-50 p-6 rounded-xl">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">For Home Loans</h4>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Qualified medical professional (MBBS/MD/MS/BDS/MDS)</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Age: 21 to 65 years</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Minimum income: ₹50,000 per month</span>
                      </li>
                      <li className="flex items-start">
                        <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3"></span>
                        <span className="text-gray-700">Good credit score (750+)</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  📑 Documents Required
                </h2>
                
                <div className="bg-gray-50 p-6 rounded-xl mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Standard Documents</h4>
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">KYC documents (PAN, Aadhaar, Passport, etc.)</span>
                    </li>
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">Medical registration certificate (MCI/DCI)</span>
                    </li>
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">Degree and qualification proof</span>
                    </li>
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">Bank statements (last 6–12 months)</span>
                    </li>
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">ITRs and financial statements (if running a business)</span>
                    </li>
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">Business registration proof (if applicable)</span>
                    </li>
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700">Quotation/invoice (for equipment purchase loans)</span>
                    </li>
                  </ul>
                </div>
                
                <div className="bg-primary-50 p-6 rounded-xl">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">💡 Tips to Get MSME Loans Easily</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Maintain a good credit score (ideally 700+)</li>
                    <li>• Keep financial documents updated and organized</li>
                    <li>• Start with government-backed schemes (CGTMSE, PMEGP)</li>
                    <li>• Build a solid business plan if starting a new practice</li>
                  </ul>
                </div>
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
                  Ready to Apply for Your Loan?
                </h2>
                <p className="text-xl text-primary-100 mb-8">
                  Get pre-approved for your home loan or business loan with competitive rates and quick processing.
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