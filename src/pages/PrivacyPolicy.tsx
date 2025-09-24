import React from 'react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
        
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Effective Date: [Insert Date]</h2>
            <p>Thank you for using our Mindfulness App (the "App"). We are committed to protecting your privacy and ensuring that your personal information is handled in a safe and responsible manner. This Privacy Policy explains how we collect, use, and protect your information when you use our App.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">Information We Collect</h3>
            <p>When you use our App, we may collect the following types of information:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li><strong>Usage Data:</strong> Information about how you use the App, such as the features you access, the duration of your meditation sessions, and your preferences.</li>
              <li><strong>Device Information:</strong> Information about the device you use to access the App, such as device model, operating system, and browser type.</li>
              <li><strong>Personal Information:</strong> If you choose to create an account, we may collect your email address, username, and other information you provide during registration.</li>
              <li><strong>Meditation Data:</strong> Information about your meditation practice, including session duration, frequency, and progress towards goals.</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">How We Store Your Information</h3>
            <p>Your information is primarily stored locally on your device using IndexedDB. This means that your data remains under your control and is not automatically transmitted to our servers unless you explicitly choose to back up your data to cloud storage.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">How We Use Your Information</h3>
            <p>We use your information to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Provide and improve our App and its features</li>
              <li>Personalize your experience</li>
              <li>Track your progress and provide feedback</li>
              <li>Send you notifications about your practice (if you have enabled this feature)</li>
              <li>Respond to your questions and provide support</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">Data Security</h3>
            <p>We take reasonable measures to protect your information from unauthorized access, use, or disclosure. However, please be aware that no method of transmission over the internet or electronic storage is completely secure, and we cannot guarantee absolute security.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">Your Rights</h3>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of any inaccurate or incomplete information</li>
              <li>Request deletion of your personal information</li>
              <li>Withdraw your consent to our processing of your information at any time</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">Changes to This Privacy Policy</h3>
            <p>We may update this Privacy Policy from time to time. When we do, we will revise the "Effective Date" at the top of this policy. We encourage you to review this policy periodically to stay informed about how we are protecting your information.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-3">Contact Us</h3>
            <p>If you have any questions or concerns about this Privacy Policy or our privacy practices, please contact us at: [Insert Contact Information]</p>
          </div>
        </div>
      </div>
    </div>
  );
}