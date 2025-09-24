import React from 'react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
        
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Effective Date: [Insert Date]</h2>
            <p>Welcome to our Mindfulness App (the "App"). By accessing or using our App, you agree to be bound by these Terms of Service ("Terms"). Please read them carefully.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h3>
            <p>By using the App, you represent and warrant that you are at least 18 years of age and have the legal capacity to enter into these Terms. If you do not agree to these Terms, you may not use the App.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">2. License to Use the App</h3>
            <p>Subject to your compliance with these Terms, we grant you a limited, non-exclusive, non-transferable, revocable license to download, install, and use the App for your personal, non-commercial use.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">3. User Conduct</h3>
            <p>When using the App, you agree not to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe upon the intellectual property rights of others</li>
              <li>Attempt to reverse engineer, decompile, or disassemble any part of the App</li>
              <li>Introduce any viruses, malware, or other harmful code into the App</li>
              <li>Interfere with or disrupt the operation of the App or the servers and networks used to make the App available</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">4. Intellectual Property</h3>
            <p>All content and materials included in the App, such as text, graphics, logos, images, audio clips, digital downloads, data compilations, and software, are the property of Mindfulness App or its licensors and are protected by copyright, trademark, and other intellectual property laws.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">5. Disclaimer of Warranties</h3>
            <p>The App is provided on an "as is" and "as available" basis. We make no representations or warranties of any kind, express or implied, regarding the use or the results of the App in terms of its correctness, accuracy, reliability, or otherwise.</p>
            <p>To the maximum extent permitted by applicable law, we disclaim all warranties, express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, and non-infringement.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">6. Limitation of Liability</h3>
            <p>To the maximum extent permitted by applicable law, in no event shall Mindfulness App or its affiliates, directors, officers, employees, agents, partners, or licensors be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the App.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">7. Indemnification</h3>
            <p>You agree to indemnify, defend, and hold harmless Mindfulness App and its affiliates, directors, officers, employees, agents, partners, and licensors from and against any claims, liabilities, damages, judgments, awards, losses, costs, expenses, or fees (including reasonable attorneys' fees) arising out of or relating to your violation of these Terms or your use of the App.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">8. Changes to the Terms</h3>
            <p>We may modify these Terms at any time by posting the updated Terms on the App. Your continued use of the App after the posting of the updated Terms constitutes your acceptance of the updated Terms.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">9. Termination</h3>
            <p>We may terminate or suspend your access to the App immediately, without prior notice or liability, for any reason whatsoever, including but not limited to if you breach these Terms.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">10. Governing Law</h3>
            <p>These Terms shall be governed and construed in accordance with the laws of [Insert Jurisdiction], without regard to its conflict of law provisions.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">11. Contact Us</h3>
            <p>If you have any questions or concerns about these Terms, please contact us at: [Insert Contact Information]</p>
          </div>
        </div>
      </div>
    </div>
  );
}