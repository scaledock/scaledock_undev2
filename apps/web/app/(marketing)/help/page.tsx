import Link from "next/link";
import { Search, Book, MessageCircle, FileText, Settings, Shield } from "lucide-react";
import Footer from "../_components/Footer";

export default function HelpCenterPage() {
  const categories = [
    { title: "Getting Started", icon: <Book className="w-6 h-6" />, desc: "Learn the basics and set up your agency workspace." },
    { title: "Billing & Invoicing", icon: <FileText className="w-6 h-6" />, desc: "Understand subscriptions, payments, and Razorpay integration." },
    { title: "Client Portal", icon: <MessageCircle className="w-6 h-6" />, desc: "How clients interact, approve tasks, and view reports." },
    { title: "Account Settings", icon: <Settings className="w-6 h-6" />, desc: "Manage team roles, notifications, and preferences." },
    { title: "Security & Privacy", icon: <Shield className="w-6 h-6" />, desc: "Data protection, GDPR compliance, and security policies." },
  ];

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col pt-20">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold">How can we help you today?</h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Search our knowledge base or browse categories below to find exactly what you need.
          </p>
          <div className="max-w-2xl mx-auto relative mt-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search for articles, guides, or topics..." 
              className="w-full pl-12 pr-4 py-4 rounded-full text-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 px-6 max-w-6xl mx-auto w-full flex-grow">
        <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Browse by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, idx) => (
            <Link href={`/help/${category.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} key={idx}>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer h-full">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                  {category.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{category.title}</h3>
                <p className="text-slate-600 text-sm">{category.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-white border-t border-slate-200 py-16 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Still need help?</h2>
          <p className="text-slate-600 mb-8">Our support team is available 24/7 to help you with any technical or billing issues.</p>
          <Link href="/contact">
            <button className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-full font-medium transition-colors">
              Contact Support
            </button>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}