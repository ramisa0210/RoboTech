// frontend/src/components/footer.tsx
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="py-12 px-4 bg-gray-950 border-t border-gray-800 mt-20">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">ROBOTECH</h3>
            <p className="text-gray-400">
              Advancing robotics technology through innovation, education, and community collaboration.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-400 hover:text-purple-400 transition-colors">Home</Link></li>
              <li><Link href="/shop" className="text-gray-400 hover:text-purple-400 transition-colors">Shop</Link></li>
              <li><Link href="/courses" className="text-gray-400 hover:text-purple-400 transition-colors">Courses</Link></li>
              <li><Link href="/about" className="text-gray-400 hover:text-purple-400 transition-colors">About Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-bold mb-4">Support</h3>
            <ul className="space-y-2">
              <li><Link href="/docs" className="text-gray-400 hover:text-purple-400 transition-colors">Documentation</Link></li>
              <li><Link href="/faq" className="text-gray-400 hover:text-purple-400 transition-colors">FAQs</Link></li>
              <li><Link href="/forum" className="text-gray-400 hover:text-purple-400 transition-colors">Forum</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-purple-400 transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-bold mb-4">Connect With Us</h3>
            <ul className="space-y-2">
              <li><Link href="#" className="text-gray-400 hover:text-purple-400 transition-colors">Twitter</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-purple-400 transition-colors">Facebook</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-purple-400 transition-colors">LinkedIn</Link></li>
              <li><Link href="#" className="text-gray-400 hover:text-purple-400 transition-colors">GitHub</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="text-center text-gray-500 pt-8 border-t border-gray-800">
          <p>© 2025 ROBOTECH. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}