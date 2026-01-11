import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Terms & Conditions - Service Agreement',
  description: 'Read the terms and conditions for using Medi Estate services. Understand your rights and responsibilities when using our platform.',
  openGraph: {
    title: 'Terms & Conditions - Service Agreement | Medi Estate',
    description: 'Read the terms and conditions for using Medi Estate services.',
  },
}

export default function TermsPage() {
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Terms & Conditions</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-8">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-700 mb-4">
                By accessing and using the Medi Estate website and services, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Services Provided</h2>
              <p className="text-gray-700 mb-4">
                Medi Estate provides real estate services including:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Property listing and search services</li>
                <li>Real estate consultation and advice</li>
                <li>Property viewing arrangements</li>
                <li>Market analysis and property valuation</li>
                <li>Transaction facilitation and support</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Responsibilities</h2>
              <p className="text-gray-700 mb-4">
                As a user of our services, you agree to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Provide accurate and complete information</li>
                <li>Use our services for lawful purposes only</li>
                <li>Respect the privacy and rights of other users</li>
                <li>Not engage in fraudulent or deceptive practices</li>
                <li>Comply with all applicable laws and regulations</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Property Information</h2>
              <p className="text-gray-700 mb-4">
                While we strive to provide accurate property information:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Property details are subject to change without notice</li>
                <li>We recommend independent verification of all information</li>
                <li>Property availability is not guaranteed</li>
                <li>Prices and terms are subject to negotiation</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Communication Consent</h2>
              <p className="text-gray-700 mb-4">
                By providing your contact information, you consent to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Receive communications via phone, email, and SMS</li>
                <li>WhatsApp messages (if explicitly consented)</li>
                <li>Marketing communications about our services</li>
                <li>Follow-up communications regarding your inquiries</li>
              </ul>
              <p className="text-gray-700 mt-4">
                You may opt out of communications at any time by contacting us or following unsubscribe instructions.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Limitation of Liability</h2>
              <p className="text-gray-700 mb-4">
                Medi Estate shall not be liable for:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Any direct, indirect, or consequential damages</li>
                <li>Loss of profits or business opportunities</li>
                <li>Errors or omissions in property information</li>
                <li>Actions of third parties, including property owners</li>
                <li>Technical issues or website downtime</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Intellectual Property</h2>
              <p className="text-gray-700 mb-4">
                All content on this website, including text, graphics, logos, and images, is the property of Medi Estate and is protected by copyright and other intellectual property laws. You may not reproduce, distribute, or create derivative works without our written permission.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Privacy Policy</h2>
              <p className="text-gray-700 mb-4">
                Your privacy is important to us. Please review our Privacy Policy, which also governs your use of our services, to understand our practices regarding the collection and use of your personal information.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Termination</h2>
              <p className="text-gray-700 mb-4">
                We reserve the right to terminate or suspend your access to our services at any time, without prior notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Governing Law</h2>
              <p className="text-gray-700 mb-4">
                These Terms shall be governed by and construed in accordance with the laws of the State of California, without regard to its conflict of law provisions. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts of California.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Changes to Terms</h2>
              <p className="text-gray-700 mb-4">
                We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting on our website. Your continued use of our services after any changes constitutes acceptance of the new Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Contact Information</h2>
              <p className="text-gray-700 mb-4">
                If you have any questions about these Terms & Conditions, please contact us:
              </p>
              <div className="bg-gray-50 p-6 rounded-lg">
                <p className="text-gray-700 mb-2"><strong>Email:</strong> legal@mediestate.com</p>
                <p className="text-gray-700 mb-2"><strong>Phone:</strong> +1 (234) 567-890</p>
                <p className="text-gray-700"><strong>Address:</strong> 123 Real Estate Ave, Suite 100, Beverly Hills, CA 90210</p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}