import React from 'react';

export default function HelpCenter() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Help Center</h1>
        
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Frequently Asked Questions</h2>
            
            <div className="space-y-6">
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-2">How do I start a meditation session?</h3>
                <p>To start a meditation session, simply navigate to the home page and click on the "Start Meditation" button. You will be guided through the meditation process with audio instructions and visual cues.</p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-2">How do I track my progress?</h3>
                <p>Your meditation progress is automatically tracked and displayed on the home page. You can see your streak, total minutes meditated, and your meditation history.</p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-2">Can I customize my meditation experience?</h3>
                <p>Yes, you can customize your meditation experience by selecting different meditation courses, durations, and background sounds. You can also adjust the volume and mute the audio if needed.</p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-2">How does the breathing exercise work?</h3>
                <p>The breathing exercise guides you through different phases of breathing (inhale, hold, exhale) with visual animations and timing cues. You can choose from different breathing patterns to suit your needs.</p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-2">Is my data stored securely?</h3>
                <p>Yes, your meditation data is stored locally on your device using IndexedDB, which is a secure storage mechanism. Your data is not automatically shared with our servers unless you explicitly choose to back it up.</p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-2">How do I change the app theme?</h3>
                <p>You can switch between light and dark themes by using the theme toggle located in the app's navigation menu.</p>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-2xl font-semibold mb-4">Getting Started</h2>
            <p>Welcome to Mindfulness App! Follow these simple steps to begin your mindfulness journey:</p>
            <ol className="list-decimal pl-6 mt-2 space-y-2">
              <li><strong>Explore the App:</strong> Familiarize yourself with the different features and options available.</li>
              <li><strong>Start Small:</strong> Begin with short meditation sessions (5-10 minutes) and gradually increase the duration as you become more comfortable.</li>
              <li><strong>Set a Schedule:</strong> Try to meditate at the same time each day to establish a consistent practice.</li>
              <li><strong>Use the Breathing Exercises:</strong> Incorporate breathing exercises into your daily routine to help reduce stress and improve focus.</li>
              <li><strong>Track Your Progress:</strong> Monitor your meditation streak and total minutes meditated to stay motivated.</li>
            </ol>
          </div>
          
          <div>
            <h2 className="text-2xl font-semibold mb-4">Tips for Better Meditation</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Find a quiet, comfortable space where you won't be disturbed</li>
              <li>Wear loose, comfortable clothing</li>
              <li>Maintain a straight but relaxed posture</li>
              <li>Focus on your breath or the guided instructions</li>
              <li>Don't worry about thoughts that arise - simply acknowledge them and return your focus to your meditation</li>
              <li>Be patient with yourself - meditation is a skill that takes time to develop</li>
            </ul>
          </div>
          
          <div>
            <h2 className="text-2xl font-semibold mb-4">Contact Support</h2>
            <p>If you have any questions or need further assistance, please don't hesitate to contact our support team at: [Insert Contact Information]</p>
          </div>
        </div>
      </div>
    </div>
  );
}