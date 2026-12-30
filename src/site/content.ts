/* poscura.ca copy, word for word from the live site (Dec 2026). Only the layout and style are new. */

export const NAV = [
  { label: "About Us", to: "/landing/about" },
  { label: "Our Story", to: "/landing/our-story" },
  { label: "How It Works", section: "how-it-works" },
  { label: "Why Poscura", section: "why-poscura" },
  { label: "Pricing", section: "pricing" },
  { label: "Contact", section: "contact" },
] as const;

export const HERO = {
  eyebrow: "Your AI Personalized Posture Coach & Workout Companion",
  title: ["Your AI Personalized", "Posture Coach"],
  lead: "Detect poor posture. Get personalized workouts. Build healthier habits every day.",
  body: [
    "Poscura uses AI to monitor your posture, identify risks before discomfort develops, and create personalized workout programs designed specifically for your body and lifestyle.",
    "Whether you work at a desk, study for hours, or spend long periods in front of screens, Poscura helps you sit better, move better, and feel better.",
  ],
  tagline: "MONITOR. IMPROVE. TRANSFORM.",
  primary: "Start Free Trial",
  secondary: "Watch Demo",
};

export const OUTCOMES = {
  eyebrow: "WHAT POSCURA DOES FOR YOU",
  title: ["Outcomes That", "Change Your Day"],
  sub: "Less pain. Better posture. More energy. Personalized guidance that evolves with you.",
  features: [
    {
      key: "real-time",
      title: "Real-Time AI Posture Coaching",
      body: "Your camera becomes a personal posture coach. Poscura continuously analyzes your posture while you work and provides instant feedback when unhealthy habits are detected. Prevent slouching, reduce strain, and build lasting posture awareness before discomfort becomes pain.",
      points: ["Real-time posture monitoring", "Instant posture correction alerts", "Early detection of posture risks", "Works on desktop and mobile devices"],
    },
    {
      key: "understand-what",
      title: "Understand What’s Causing Your Discomfort",
      body: "After every posture session, Poscura generates a personalized posture health report. Discover exactly where your posture needs attention, understand your biggest risk areas, and receive clear recommendations to improve alignment and reduce discomfort.",
      points: ["AI posture score", "Risk assessment", "Trend tracking", "Improvement recommendations", "Progress comparison over time"],
    },
    {
      key: "personalized-workouts",
      title: "Personalized Workouts Built Just For You",
      body: "No generic stretching videos. Poscura creates customized workout plans based on your posture results, discomfort history, and improvement goals. Each program combines mobility, stretching, and strengthening exercises designed to address your specific posture challenges.",
      points: ["Personalized exercise programs", "Guided workout videos", "Daily schedules and reminders", "Progress tracking", "Adaptive AI recommendations"],
    },
    {
      key: "community-support",
      title: "Community & AI Support",
      body: "Connect and share progress with a supportive community. Get instant, expert-backed advice from our digital AI assistant whenever you need guidance on posture, exercises, or healthy habits.",
      points: ["Supportive community of users", "24/7 AI assistant guidance", "Expert-backed answers", "Share milestones and wins"],
    },
  ],
};

export const STEPS = {
  eyebrow: "HOW POSCURA WORKS",
  title: ["Four Steps To A", "Healthier You"],
  sub: "Monitor, analyze, improve, and progress — all guided by AI.",
  items: [
    { title: "Monitor", body: "Start a posture session and let AI analyze your posture in real time." },
    { title: "Analyze", body: "Receive a personalized posture report highlighting strengths, risks, and opportunities for improvement." },
    { title: "Improve", body: "Follow AI-generated workouts designed specifically for your posture needs." },
    { title: "Progress", body: "Track your improvement over time and build healthier habits that last." },
  ],
};

export const PROBLEM = {
  eyebrow: "THE INVISIBLE PROBLEM",
  title: ["Poor Posture Doesn’t", "Happen Overnight"],
  body: "Small daily habits create long-term health problems. Hours spent sitting, studying, gaming, or working at a desk gradually affect your neck, shoulders, back, and overall well-being. The sooner you identify unhealthy posture patterns, the easier they are to correct.",
  quote: "Poscura Helps You Take Action Before Discomfort Becomes Chronic Pain.",
  audiences: [
    { title: "For Office Workers", body: "Long hours at a desk can lead to neck pain, back pain, fatigue, and reduced productivity. Poscura helps you maintain healthy posture habits throughout the workday with real-time coaching and personalized corrective exercises." },
    { title: "For Students", body: "Studying for hours each day places significant stress on developing muscles and joints. Poscura helps students build healthy posture habits early, improving comfort, focus, and long-term spinal health." },
    { title: "For Businesses", body: "Healthy employees are more productive employees. Poscura helps organizations improve workplace wellness through posture monitoring, personalized workout programs, posture analytics, and actionable insights for HR teams." },
  ],
};

export const WHY = {
  eyebrow: "WHY POSCURA",
  title: ["Outcomes Over", "Features"],
  sub: "Poscura is built around the results you actually want — less pain, better posture, and more energy every single day.",
  items: [
    { title: "Less Neck & Back Pain", body: "Catch strain before it turns into chronic discomfort." },
    { title: "Better Posture While Working", body: "Real-time coaching keeps you aligned all day." },
    { title: "More Energy & Productivity", body: "Move better, focus longer, feel sharper." },
    { title: "Personalized Guidance", body: "AI workouts tailored to your body and goals." },
    { title: "Clear Improvement Over Time", body: "Track measurable progress week after week." },
  ],
};

type Plan = { name: string; tag?: string; popular?: boolean; old?: string; price: string; unit: string; save?: string; trial?: string; range?: string; points: string[]; biz?: string[] };

export const PRICING = {
  eyebrow: "PRICING",
  title: ["Simple, Transparent", "Pricing"],
  sub: "Choose the plan that fits your needs. Start free, upgrade anytime.",
  save: { personal: "Save Up To 25%", business: "Save Up To 20%" },
  cta: "Subscribe",
  personal: {
    monthly: [
      { name: "FREEMIUM", price: "Free", unit: "Monitoring time: 600 minutes/month", points: ["Limited monitoring time per month", "Personalized workout plans", "Basic progress tracking and reporting"] },
      { name: "INDIVIDUAL", popular: true, old: "CA$12.99", save: "Save 30%", price: "CA$ 9.09", unit: "Billing monthly", points: ["3 months free trial", "Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"] },
      { name: "FAMILY", tag: "Sharing up to 5 users", old: "CA$39.99", save: "Save 30%", price: "CA$ 27.99", unit: "Billing monthly", points: ["3 months free trial", "Everything in Individual", "5 separate user profiles", "Family progress dashboard", "Priority support"] },
    ] as Plan[],
    annual: [
      { name: "INDIVIDUAL", popular: true, old: "CA$116.99", save: "Save 30%", price: "CA$ 81.89", unit: "Billing annual", points: ["3 months free trial", "Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"] },
      { name: "FAMILY", tag: "Sharing up to 5 users", popular: true, old: "CA$359.99", save: "Save 30%", price: "CA$ 251.99", unit: "Billing annual", points: ["3 months free trial", "Everything in Individual", "5 separate user profiles", "Family progress dashboard", "Priority support"] },
    ] as Plan[],
  },
  business: {
    monthly: [
      { name: "STARTER", price: "CA$ 10.99", unit: "per user/month", range: "1 - 49 users", points: ["Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"], biz: ["Team management", "Advanced analytics"] },
      { name: "PROFESSIONAL", popular: true, price: "CA$ 8.99", unit: "per user/month", range: "50 - 199 users", points: ["Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"], biz: ["Team management", "Advanced analytics", "Priority support"] },
      { name: "ENTERPRISE", price: "CA$ 6.99", unit: "per user/month", range: "200+ users", points: ["Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"], biz: ["Team management", "Advanced analytics", "Priority support", "Dedicated account manager"] },
    ] as Plan[],
    annual: [
      { name: "STARTER", price: "CA$ 104.99", unit: "per user/year", range: "1 - 49 users", points: ["Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"], biz: ["Team management", "Advanced analytics"] },
      { name: "PROFESSIONAL", popular: true, price: "CA$ 85.99", unit: "per user/year", range: "50 - 199 users", points: ["Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"], biz: ["Team management", "Advanced analytics", "Priority support"] },
      { name: "ENTERPRISE", price: "CA$ 66.99", unit: "per user/year", range: "200+ users", points: ["Unlimited monitoring time", "Personalized workout plans", "Progress tracking and reporting", "AI chatbot support"], biz: ["Team management", "Advanced analytics", "Priority support", "Dedicated account manager"] },
    ] as Plan[],
  },
};
export type { Plan };

export const TESTIMONIALS = {
  title: "Helping People Sit Better, Move Better, And Feel Better",
  sub: "See how Poscura is helping professionals, students, and families improve posture and reduce discomfort through personalized AI coaching.",
  items: [
    { quote: "Poscura has completely changed how I sit at my desk. The real-time feedback catches me slouching before I even notice. My back pain has decreased significantly in just weeks.", name: "Mark P.", role: "Software Engineer" },
    { quote: "As someone who spends 10+ hours a day on a computer, this app is a lifesaver. The personalized exercises are easy to follow and I can feel the difference in my energy levels.", name: "Sandra S.", role: "Graphic Designer" },
    { quote: "I never thought posture could affect my focus so much. Since using Poscura, I’m more alert during study sessions and my neck pain is almost gone. Highly recommend!", name: "David T.", role: "University Student" },
  ],
};

export const DOWNLOAD = {
  title: "Get Poscura On All Your Devices",
  sub: "Improve your posture wherever you go. Download Poscura on your mobile devices and computers for seamless posture tracking.",
  mobile: { title: "Mobile Apps", body: "Take Poscura with you anywhere. Get real-time posture feedback and exercises on the go." },
  desktop: { title: "Desktop Apps", body: "Monitor your posture while working on your computer. Perfect for long hours at your desk." },
};

export const START = {
  eyebrow: "START TODAY",
  title: ["Start Your Posture", "Transformation Today"],
  body: "Stop guessing what's wrong with your posture. Let AI identify your posture risks, guide your improvement, and create personalized workouts that help you feel your best every day.",
  getTitle: "WHAT YOU'LL GET",
  get: ["Real-time posture coaching", "Personalized workout plans", "AI posture reports", "Progress tracking", "Community support", "Available on desktop and mobile"],
  cta: "Start Free Today",
};

export const CONTACT = {
  eyebrow: "CONTACT",
  title: ["Talk To The", "Poscura Team"],
  sub: "Fill out the form below and we'll get back to you as soon as possible.",
  web: "www.poscura.ca",
  phones: ["+1 (613) 967 7289", "+1 (437) 293 7271"],
  email: "Sales@motionfuture.ca",
  fields: { first: "First Name *", last: "Last Name *", email: "Email *", business: "Business", phone: "Phone Number", message: "Let Us Know How We Can Help" },
  submit: "Submit",
};

export const FOOTER = {
  tagline: "Your AI Personalized Posture Coach. Sit better, move better, feel better.",
  product: { title: "PRODUCT", links: [["How It Works", "how-it-works"], ["Pricing", "pricing"], ["Why Poscura", "why-poscura"]] as const },
  company: { title: "COMPANY", links: [["About Us", "/landing/about"], ["Our Story", "/landing/our-story"], ["Contact", "contact"]] as const },
  legal: { title: "LEGAL", links: [["Privacy Policy", "/landing/privacy-policy"], ["Terms Of Service", "/landing/term-of-service"], ["Data Deletion Instructions", "/landing/data-deletion"]] as const },
  social: [
    ["LinkedIn", "https://linkedin.com/company/motion-future-inc/"],
    ["Facebook", "https://www.facebook.com/profile.php?id=61584930211267"],
    ["Instagram", "https://www.instagram.com/poscura2025/"],
    ["X", "https://x.com/motionfutureinc"],
  ] as const,
  copy: "© 2026 Poscura. All Rights Reserved",
};

export const ABOUT = {
  title: ["Helping People Build", "Healthier Posture Habits Every Day"],
  intro: [
    "At Poscura, we believe that better posture leads to a healthier, more productive, and more confident life.",
    "Millions of people spend hours each day sitting at desks, attending virtual meetings, studying, gaming, or using mobile devices. Over time, these habits can contribute to neck pain, back discomfort, muscle imbalances, fatigue, and reduced well-being.",
  ],
  missionLead: "Our mission is simple:",
  missionLine: "Make professional posture coaching accessible to everyone through the power of Artificial Intelligence.",
  body: [
    "Poscura combines real-time posture monitoring, personalized health insights, and adaptive workout programs into a single platform that helps people improve their posture and move better every day.",
    "Unlike traditional posture tracking tools, Poscura doesn’t just tell you what’s wrong—it helps you understand why it happens and provides personalized guidance to improve it.",
    "Whether you’re a professional working long hours at a desk, a student, a remote worker, or someone looking to improve overall wellness, Poscura acts as your personal AI posture coach, helping you build healthier habits that last.",
  ],
  mission: { title: "Our Mission", body: "To empower individuals and organizations with intelligent posture monitoring, personalized workout programs, and actionable insights that create healthier lifestyles and workplaces." },
  vision: { title: "Our Vision", body: "To become the world’s most trusted AI-powered posture and wellness platform, helping people prevent discomfort, improve movement, and achieve long-term musculoskeletal health." },
  teamTitle: "Meet Our Team",
  teamSub: "Experts in physical therapy, AI, and design working together to improve your health.",
  team: [
    { name: "Long Nguyen", role: "Founder and CEO/CTO", img: "Long" },
    { name: "Quang Le", role: "Co-founder and CFO", img: "QuangLe" },
    { name: "Nhan Hoang", role: "Co-founder and COO", img: "NhanHoang" },
    { name: "Tung Nguyen", role: "Co-founder and CSO", img: "TungNguyen" },
    { name: "Sinh Nguyen", role: "Industry Advisor", img: "SinhNguyen" },
    { name: "Phong Nguyen", role: "AI/ML Advisor", img: "PhongNguyen" },
  ],
};

export const STORY = {
  title: ["Our", "Story"],
  paragraphs: [
    "The story of Poscura began with a deeply personal turning point in my own life. As a software engineer, I had spent years working long hours at a desk, rarely moving and often ignoring the strain building in my neck and back. Eventually, the consequences caught up with me: I developed a severe neck condition that led to surgery in May 2022.",
    "During recovery, I finally understood just how much damage poor posture and prolonged sedentary work can cause. That period forced me to slow down, reflect, and recognize a powerful truth —technology, when used thoughtfully, could help prevent exactly the kind of condition I had endured.",
    "Driven by this realization, I started exploring how emerging technologies—computer vision, machine learning, artificial intelligence, and more recently, generative AI—could encourage healthier posture and movement habits. I reached out to musculoskeletal experts within my network and gained deep insights into MSK treatment and prevention. Their expertise blended perfectly with our early concept and sharpened the vision for what this solution could become.",
    "Everything changed when we built our first prototype. For the first time, we could capture body movements through a simple camera and evaluate how closely they matched ideal motion patterns. It was a breakthrough—a clear, tangible demonstration of how technology could guide people toward better posture in real time. That prototype became the technological heart of what would eventually evolve into Poscura",
    "Encouraged by its potential, we began gathering professional collaboration and financial backing to transform this idea into a real product that could help people everywhere. After months of development, refinement, and testing, we proudly launched the first version of Poscura in May 2026. Since then, it has continued to evolve, improving steadily as we work to deliver even more value to users.",
    "What started as a personal struggle has grown into something much larger: a mission to help millions avoid the pain I once faced, and to empower people everywhere with a smarter, healthier, AI-driven way to care for their posture.",
  ],
  author: { initials: "LN", name: "Long Nguyen", role: "Founder & CEO/CTO" },
};

type Block = { h?: string; p?: string[]; list?: string[]; note?: string };
export type LegalDoc = { eyebrow: string; title: string; date?: string; intro?: string[]; sections: { title: string; blocks: Block[] }[] };

export const PRIVACY: LegalDoc = {
  eyebrow: "PRIVACY POLICY", title: "Privacy Policy", date: "Effective Date: 30/12/2025",
  intro: ["We respect your privacy and are committed to protecting your personal information. This policy explains how we collect, use, and protect your data in compliance with Canadian privacy laws, including PIPEDA."],
  sections: [
    { title: "INFORMATION WE COLLECT", blocks: [
      { h: "1.1 Personal Information", p: ["Information you provide when creating an account:"], list: ["Email address", "Name (optional)", "Age range (optional)", "Activity preferences (optional)"] },
      { h: "1.2 Usage Information", p: ["Automatically collected when you use the Service:"], list: ["Time and date of use", "Feature interactions", "Device type, operating system, and browser type", "Computer vision metadata (skeleton points and coordinates)"], note: "Important: We do not record or store raw video or images from your camera." },
    ] },
    { title: "CAMERA & COMPUTER VISION DATA", blocks: [{ p: ["POSCURA uses your device camera to analyze posture, with strict privacy safeguards:"], list: ["Camera input is processed locally on your device wherever possible", "No raw camera footage is uploaded or stored", "Only derived posture metadata may be stored in anonymized form for personalization"] }] },
    { title: "HOW WE USE YOUR INFORMATION", blocks: [{ p: ["To:"], list: ["Provide and improve the Service", "Personalize recommendations", "Respond to support requests", "Analyze usage trends", "Offer optional marketing communications with your consent"] }] },
    { title: "SHARING INFORMATION", blocks: [{ p: ["We do not sell or share personal data with third parties for profit.", "We may share:"], list: ["With trusted service providers such as hosting or analytics partners", "If required by law", "With your explicit consent"] }] },
    { title: "DATA SECURITY", blocks: [{ p: ["We use administrative, technical, and physical safeguards to protect personal data."] }] },
    { title: "DATA RETENTION", blocks: [{ p: ["We retain data only as necessary for:"], list: ["Service continuity", "Legal compliance", "Safety and performance improvements"] }, { p: ["You may request deletion of your data at any time."] }] },
    { title: "YOUR RIGHTS", blocks: [{ p: ["Under Canadian law, you can request:"], list: ["Access to your data", "Correction of inaccuracies", "Deletion of your account/data", "Withdrawal of consent"] }, { p: ["Contact: info@motionfuture.ca"] }] },
    { title: "MINORS", blocks: [{ p: ["Our Service is not intended for individuals under the age of 13."] }] },
    { title: "INTERNATIONAL DATA TRANSFERS", blocks: [{ p: ["We may transfer data to Canada-based servers. If data leaves Canada, we provide appropriate legal safeguards."] }] },
    { title: "CHANGES TO THIS PRIVACY POLICY", blocks: [{ p: ["We will notify you of changes via email or in-app notices."] }] },
    { title: "MEDICAL & WELLNESS DISCLAIMER", blocks: [{ p: ["POSCURA is a wellness and posture support application.It is not a medical device and does not provide medical advice, diagnosis, or treatment.", "Posture insights and recommendations are provided for general wellness and informational purposes only and do not replace professional medical or physiotherapy advice.", "Always consult a qualified healthcare professional regarding health, posture, or exercise decisions.\nUse of the Service is at your own risk."] }] },
    { title: "CONTACT", blocks: [{ p: ["Privacy questions:", "Email: info@motionfuture.ca", "Address: 295 The West Mall, #726 Etobicoke, ON M9C 4Z4"] }] },
  ],
};

export const TERMS: LegalDoc = {
  eyebrow: "TERMS OF SERVICE", title: "Terms Of Service", date: "Effective Date: 30/12/2025",
  intro: ["Welcome to POSCURA (“we”, “our”, “us”). These Terms & Conditions (“Terms”) govern your access to and use of our websites, mobile applications and related services (collectively, the “Service”). By using the Service, you agree to these Terms.", "If you do not agree, please do not use the Service."],
  sections: [
    { title: "ACCEPTANCE OF TERMS", blocks: [{ p: ["By accessing or using the Service you affirm that you are legally capable of entering into binding contracts, and agree to follow and be bound by these Terms and all applicable laws and regulations."] }] },
    { title: "DESCRIPTION OF SERVICE", blocks: [{ p: ["POSCURA is a wellness support platform that uses camera-based computer vision and AI to help users become more aware of posture and movement patterns, and to encourage healthier habits.", "POSCURA is intended for general wellness and educational purposes only, and is not a medical service, medical diagnosis, or physiotherapy service."] }] },
    { title: "POSCURA IS NOT MEDICAL OR CLINICAL ADVICE", blocks: [{ p: ["The Service does not provide medical advice, diagnoses, treatment plans, or recommendations from licensed healthcare professionals."], list: ["POSCURA is not a medical device, clinical tool, or digital therapeutic.", "POSCURA does not provide clinical assessment, medical predictions, or health risk determinations.", "AI posture feedback is for wellness and movement awareness only.", "You should always seek advice from a qualified healthcare professional for any medical concerns.", "You are solely responsible for decisions about your health, fitness, or physical condition."] }] },
    { title: "PRIVACY & PERSONAL DATA", blocks: [{ p: ["Your privacy is important. Our collection, use, and disclosure of personal information is governed by our Privacy Policy. By using the Service, you consent to the collection and use of your information as outlined in the Privacy Policy."] }] },
    { title: "USER ACCOUNTS", blocks: [{ p: ["You may create an account to use certain features. You agree to:"], list: ["Provide accurate and complete information", "Maintain the confidentiality of your credentials", "Notify us of any unauthorized use"] }, { p: ["We are not liable for any loss from unauthorized use of your account."] }] },
    { title: "PERMITTED USE", blocks: [{ p: ["You may use the Service only for lawful purposes and in compliance with these Terms. You may not:"], list: ["Reverse engineer or decompile the Service", "Interfere with the Service’s security", "Use the Service in a way that violates privacy rights", "Use the Service for medical diagnosis or treatment"] }] },
    { title: "OWNERSHIP & INTELLECTUAL PROPERTY", blocks: [{ p: ["All content, code, logos, designs, and material provided by POSCURA and Motion Future (“Company Content”) are the property of POSCURA / Motion Future or its licensors.", "You may not copy, modify, distribute, or create derivative works without express written permission."] }] },
    { title: "LIMITATION OF LIABILITY", blocks: [{ p: ["To the maximum extent allowed under applicable law, in no event shall POSCURA or Motion Future be liable for:"], list: ["Indirect, incidental, special or consequential damages", "Loss of data, income, profits, or business", "Personal injury or health outcomes from use of the Service"] }, { p: ["Your sole remedy is to discontinue use of the Service."] }] },
    { title: "INDEMNIFICATION", blocks: [{ p: ["You agree to indemnify and hold harmless POSCURA / Motion Future and its officers, directors, employees, and affiliates from any claims, liabilities, losses, and expenses arising from your use of the Service or violation of these Terms."] }] },
    { title: "TERMINATION", blocks: [{ p: ["We may suspend or terminate your access at any time, with or without cause, including if you violate these Terms."] }] },
    { title: "GOVERNING LAW", blocks: [{ p: ["These Terms are governed by the laws of the Province of Ontario, Canada, without regard to its conflict of law provisions."] }] },
    { title: "CONTACT", blocks: [{ p: ["For questions or notices regarding these Terms:", "Email: info@motionfuture.ca", "Address: 295 The West Mall, #726 Etobicoke, ON M9C 4Z4"] }] },
  ],
};

export const DELETION: LegalDoc = {
  eyebrow: "DATA DELETION", title: "Data Deletion Instructions",
  intro: ["If you would like to delete your data from Poscura App, please follow one of the methods below:"],
  sections: [
    { title: "IN-APP:", blocks: [{ p: ["Go to Hamburger Menu → My Account → Delete Account"] }] },
    { title: "EMAIL REQUEST:", blocks: [{ p: ["Send an email to info@motionfuture.ca with subject \"Data Deletion Request\"", "We will process your request within 7 business days."] }] },
    { title: "WHAT GETS DELETED", blocks: [{ p: ["All personal data associated with your account will be permanently deleted, including:"], list: ["Profile information", "Usage data", "Stored content"] }] },
    { title: "CONTACT US", blocks: [{ p: ["If you have any questions, contact us at info@motionfuture.ca."] }] },
  ],
};

/* "Start Free Trial" popup — the live site's copy, word for word */
export const TRIAL = {
  title: "Your Better Posture Starts Here",
  who: "Tell us who you are?",
  individual: { title: "Individual User", sub: "For personal posture improvement" },
  business: { title: "Business User", sub: "For teams and organizations" },
  goalsTitle: "What would you like to improve your posture for?",
  goals: ["Reduce head, neck, or back pain", "Maintain upright posture", "Develop healthy movement habits", "Measure posture improvement", "Other"],
  start: "Get started",
  demo: "Request Demo",
};

