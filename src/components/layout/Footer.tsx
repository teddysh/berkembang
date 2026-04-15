'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Leaf,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Heart
} from 'lucide-react';

const FOOTER_LINKS = {
  kategori: [
    { label: 'Tanaman Daun', href: '#kategori?category=TANAMAN_DAUN' },
    { label: 'Tanaman Berbunga', href: '#kategori?category=TANAMAN_BERBUNGA' },
    { label: 'Sukulen & Kaktus', href: '#kategori?category=SUKULEN_KAKTUS' },
    { label: 'Starter Kit', href: '#kategori?category=STARTER_KIT' },
  ],
  layanan: [
    { label: 'Cara Pemesanan', href: '/bantuan/cara-pemesanan' },
    { label: 'Pengiriman', href: '/bantuan/pengiriman' },
    { label: 'Pengembalian', href: '/bantuan/pengembalian' },
    { label: 'FAQ', href: '/bantuan/faq' },
  ],
  perusahaan: [
    { label: 'Tentang Kami', href: '/tentang' },
    { label: 'Hubungi Kami', href: '/kontak' },
    { label: 'Syarat & Ketentuan', href: '/syarat-ketentuan' },
    { label: 'Kebijakan Privasi', href: '/kebijakan-privasi' },
  ],
  mitra: [
    { label: 'Menjadi Seller', href: '/daftar-seller' },
    { label: 'Mitra Petani', href: '/mitra-petani' },
    { label: 'Program Afiliasi', href: '/afiliasi' },
  ],
};

const SOCIAL_LINKS = [
  { icon: Instagram, href: 'https://instagram.com/berkembang', label: 'Instagram' },
  { icon: Facebook, href: 'https://facebook.com/berkembang', label: 'Facebook' },
  { icon: Twitter, href: 'https://twitter.com/berkembang', label: 'Twitter' },
  { icon: Youtube, href: 'https://youtube.com/berkembang', label: 'Youtube' },
];

export default function Footer() {
  return (
    <footer className="bg-green-900 dark:bg-green-950 text-green-100 mt-auto">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="relative w-12 h-12 overflow-hidden rounded-full bg-white p-0.5">
                <Image
                  src="/logo-berkembang.png"
                  alt="BerKembang Logo"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <span className="text-2xl font-bold text-white">BerKembang</span>
            </Link>
            <p className="text-green-200 mb-4 text-sm leading-relaxed">
              Marketplace tanaman hias asli petani Bandung Barat. Kami menghubungkan petani lokal dengan pecinta tanaman hias di seluruh Indonesia.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-400" />
                <span>Kabupaten Bandung Barat, Jawa Barat</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-green-400" />
                <span>+62 812 3456 7890</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-green-400" />
                <span>hello@berkembang.id</span>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="flex gap-3 mt-6">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-green-800 hover:bg-green-700 flex items-center justify-center transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Kategori */}
          <div>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Leaf className="h-4 w-4" />
              Kategori
            </h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.kategori.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-green-200 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="font-semibold text-white mb-4">Layanan</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.layanan.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-green-200 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Perusahaan & Mitra */}
          <div>
            <h3 className="font-semibold text-white mb-4">Perusahaan</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.perusahaan.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-green-200 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            
            <h3 className="font-semibold text-white mt-6 mb-4">Menjadi Mitra</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.mitra.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-green-200 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-green-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-green-300">
              &copy; {new Date().getFullYear()} BerKembang. Hak cipta dilindungi.
            </p>
            <p className="text-sm text-green-300 flex items-center gap-1">
              Dibuat dengan <Heart className="h-4 w-4 text-red-400 fill-red-400" /> oleh Petani Bandung Barat
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
