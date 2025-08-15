import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { FaShip, FaMapMarkerAlt, FaTicketAlt, FaQrcode, FaStar, FaPhone, FaEnvelope, FaFacebook, FaInstagram, FaTwitter } from 'react-icons/fa';
import { MdPayment, MdQrCodeScanner } from 'react-icons/md';
import { IoMdCheckmarkCircle } from 'react-icons/io';

const LandingPage = () => {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  
  // Parallax effects
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  
  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };
  
  const fadeInLeft = {
    hidden: { opacity: 0, x: -60 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };
  
  const fadeInRight = {
    hidden: { opacity: 0, x: 60 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };
  
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1
      }
    }
  };
  
  const scaleOnHover = {
    scale: 1.05,
    boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
    transition: { duration: 0.3, ease: "easeOut" }
  };
  
  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  
  // Handle navigation with animation
  const handleNavigateToLogin = () => {
    setIsNavigating(true);
    setTimeout(() => {
      navigate('/login');
    }, 800);
  };
  
  const testimonials = [
    {
      name: "Sarah Putri",
      location: "Jakarta",
      rating: 5,
      comment: "Pengalaman yang luar biasa! Pulau Bokori benar-benar surga tersembunyi. Sistem e-ticket sangat memudahkan perjalanan kami."
    },
    {
      name: "Ahmad Rizki",
      location: "Surabaya",
      rating: 5,
      comment: "Air lautnya jernih sekali dan pasir putihnya halus. Proses pemesanan tiket online sangat praktis dan cepat."
    },
    {
      name: "Maya Sari",
      location: "Bandung",
      rating: 5,
      comment: "Destinasi wisata yang sempurna untuk liburan keluarga. Pelayanan ferry dan sistem tiket digitalnya sangat profesional."
    }
  ];

  const activities = [
    "Snorkeling di terumbu karang yang indah",
    "Berenang di air laut yang jernih",
    "Berjemur di pantai pasir putih",
    "Fotografi landscape dan underwater",
    "Menikmati sunset yang memukau",
    "Eksplorasi hutan mangrove"
  ];

  return (
    <div className="min-h-screen bg-white relative">
      {/* Page Transition Overlay */}
      <motion.div
        className="fixed inset-0 bg-gradient-to-br from-blue-600 to-teal-500 z-50 flex items-center justify-center"
        initial={{ opacity: 0, scale: 0 }}
        animate={isNavigating ? {
          opacity: 1,
          scale: 1,
          transition: {
            duration: 0.6,
            ease: "easeInOut"
          }
        } : {
          opacity: 0,
          scale: 0,
          transition: {
            duration: 0.3
          }
        }}
        style={{ pointerEvents: isNavigating ? 'auto' : 'none' }}
      >
        <motion.div
          className="text-center text-white"
          initial={{ y: 20, opacity: 0 }}
          animate={isNavigating ? {
            y: 0,
            opacity: 1,
            transition: { delay: 0.3, duration: 0.4 }
          } : {
            y: 20,
            opacity: 0
          }}
        >
          <motion.div
            className="w-16 h-16 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <h3 className="text-2xl font-bold mb-2">Mengarahkan ke Halaman Login</h3>
          <p className="text-blue-100">Mohon tunggu sebentar...</p>
        </motion.div>
      </motion.div>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image Overlay */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-r from-blue-900/70 to-teal-600/50 z-10"
          style={{ opacity: heroOpacity }}
        ></motion.div>
        
        {/* Background Image with Parallax */}
        <motion.div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            y: heroY,
            backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><defs><linearGradient id="ocean" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%2387CEEB;stop-opacity:1" /><stop offset="50%" style="stop-color:%2320B2AA;stop-opacity:1" /><stop offset="100%" style="stop-color:%23006994;stop-opacity:1" /></linearGradient></defs><rect width="1200" height="800" fill="url(%23ocean)"/><path d="M0,400 Q300,350 600,400 T1200,400 L1200,800 L0,800 Z" fill="%23F0F8FF" opacity="0.3"/><circle cx="200" cy="200" r="80" fill="%2332CD32" opacity="0.6"/><circle cx="1000" cy="150" r="60" fill="%2332CD32" opacity="0.5"/><path d="M100,600 Q200,580 300,600 T500,600" stroke="%23FFD700" stroke-width="3" fill="none" opacity="0.7"/></svg>')`
          }}
        ></motion.div>

        {/* Hero Content */}
        <motion.div 
          className="relative z-20 text-center text-white px-4 max-w-4xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.h1 
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
            variants={fadeInUp}
          >
            Selamat Datang di
            <motion.span 
              className="block text-yellow-300"
              variants={fadeInUp}
            >
              Bokori Island E-Ticket
            </motion.span>
          </motion.h1>
          <motion.p 
            className="text-xl md:text-2xl mb-8 leading-relaxed opacity-90"
            variants={fadeInUp}
          >
            Nikmati kemudahan pembelian tiket penyebrangan ke surga tropis Sulawesi Tenggara
          </motion.p>
          <motion.div variants={fadeInUp}>
            <motion.button 
              onClick={handleNavigateToLogin}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold text-lg rounded-full shadow-2xl cursor-pointer"
              whileHover={{
                scale: 1.05,
                boxShadow: "0 0 30px rgba(255, 193, 7, 0.6)",
                transition: { duration: 0.3 }
              }}
              whileTap={{ scale: 0.95 }}
              disabled={isNavigating}
            >
              <motion.div
                className="flex items-center"
                animate={isNavigating ? {
                  scale: [1, 1.1, 1],
                  rotate: [0, 360],
                  transition: { duration: 0.8, ease: "easeInOut" }
                } : {}}
              >
                <FaTicketAlt className="mr-3" />
                {isNavigating ? 'Mengarahkan...' : 'Pesan Tiket Sekarang'}
              </motion.div>
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Floating Elements */}
        <motion.div 
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <motion.div 
              className="w-1 h-3 bg-white rounded-full mt-2"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            ></motion.div>
          </div>
        </motion.div>
      </section>

      {/* About Pulau Bokori Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeInUp}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-gray-800 mb-6"
              variants={fadeInUp}
            >
              Tentang Pulau Bokori
            </motion.h2>
            <motion.p 
              className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
              variants={fadeInUp}
            >
              Pulau Bokori adalah permata tersembunyi di Sulawesi Tenggara yang menawarkan keindahan alam tropis yang memukau dengan pantai pasir putih dan air laut yang jernih seperti kristal.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={fadeInLeft}
            >
              <h3 className="text-3xl font-bold text-gray-800 mb-6">Sejarah & Keunikan</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Pulau Bokori terletak di Kabupaten Konawe Selatan dan telah menjadi destinasi wisata unggulan Sulawesi Tenggara. Pulau ini dikenal dengan pantai pasir putihnya yang halus dan air laut berwarna biru tosca yang menawan.
              </p>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Dengan ekosistem laut yang masih terjaga, Pulau Bokori menjadi surga bagi para pecinta snorkeling dan diving. Terumbu karang yang indah dan beragam biota laut menjadi daya tarik utama pulau ini.
              </p>
              
              <h4 className="text-2xl font-semibold text-gray-800 mb-4">Aktivitas Wisata</h4>
              <motion.div 
                className="grid grid-cols-1 gap-3"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {activities.map((activity, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center"
                    variants={fadeInUp}
                  >
                    <IoMdCheckmarkCircle className="text-green-500 mr-3 text-xl" />
                    <span className="text-gray-700">{activity}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
            
            <motion.div 
              className="grid grid-cols-2 gap-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={staggerContainer}
            >
              <motion.div 
                className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl h-48 flex items-center justify-center"
                variants={fadeInRight}
                whileHover={scaleOnHover}
              >
                <div className="text-center text-white">
                  <FaMapMarkerAlt className="text-4xl mb-2 mx-auto" />
                  <p className="font-semibold">Lokasi Strategis</p>
                </div>
              </motion.div>
              <motion.div 
                className="bg-gradient-to-br from-teal-400 to-teal-600 rounded-2xl h-48 flex items-center justify-center"
                variants={fadeInRight}
                whileHover={scaleOnHover}
              >
                <div className="text-center text-white">
                  <FaShip className="text-4xl mb-2 mx-auto" />
                  <p className="font-semibold">Akses Ferry</p>
                </div>
              </motion.div>
              <motion.div 
                className="bg-gradient-to-br from-green-400 to-green-600 rounded-2xl h-48 flex items-center justify-center col-span-2"
                variants={fadeInRight}
                whileHover={scaleOnHover}
              >
                <div className="text-center text-white">
                  <FaStar className="text-4xl mb-2 mx-auto" />
                  <p className="font-semibold text-lg">Destinasi Wisata Terbaik Sulawesi Tenggara</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeInUp}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-gray-800 mb-6"
              variants={fadeInUp}
            >
              Cara Kerja Sistem E-Ticket
            </motion.h2>
            <motion.p 
              className="text-xl text-gray-600 max-w-2xl mx-auto"
              variants={fadeInUp}
            >
              Proses pemesanan yang mudah dan cepat dalam 3 langkah sederhana
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
          >
            {/* Step 1 */}
            <motion.div 
              className="text-center group"
              variants={fadeInUp}
            >
              <motion.div 
                className="bg-gradient-to-br from-blue-500 to-blue-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                whileHover={{ 
                  scale: 1.1,
                  boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)",
                  transition: { duration: 0.3 }
                }}
              >
                <FaTicketAlt className="text-white text-3xl" />
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">1. Pesan Tiket</h3>
              <p className="text-gray-600 leading-relaxed">
                Pilih jadwal keberangkatan yang sesuai dan isi data penumpang dengan lengkap melalui platform online kami.
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div 
              className="text-center group"
              variants={fadeInUp}
            >
              <motion.div 
                className="bg-gradient-to-br from-green-500 to-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                whileHover={{ 
                  scale: 1.1,
                  boxShadow: "0 10px 30px rgba(34, 197, 94, 0.4)",
                  transition: { duration: 0.3 }
                }}
              >
                <MdPayment className="text-white text-3xl" />
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">2. Bayar</h3>
              <p className="text-gray-600 leading-relaxed">
                Lakukan pembayaran melalui berbagai metode yang tersedia dan upload bukti pembayaran untuk verifikasi.
              </p>
            </motion.div>

            {/* Step 3 */}
            <motion.div 
              className="text-center group"
              variants={fadeInUp}
            >
              <motion.div 
                className="bg-gradient-to-br from-purple-500 to-purple-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                whileHover={{ 
                  scale: 1.1,
                  boxShadow: "0 10px 30px rgba(147, 51, 234, 0.4)",
                  transition: { duration: 0.3 }
                }}
              >
                <MdQrCodeScanner className="text-white text-3xl" />
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">3. Scan & Berangkat</h3>
              <p className="text-gray-600 leading-relaxed">
                Tunjukkan QR code tiket digital Anda di pelabuhan untuk validasi dan nikmati perjalanan ke Pulau Bokori.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-teal-50">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeInUp}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-gray-800 mb-6"
              variants={fadeInUp}
            >
              Testimoni Pengunjung
            </motion.h2>
            <motion.p 
              className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
              variants={fadeInUp}
            >
              Dengarkan pengalaman menakjubkan dari para wisatawan yang telah mengunjungi Pulau Bokori
            </motion.p>
          </motion.div>

          {/* Desktop View - Grid */}
          <motion.div 
            className="hidden md:grid md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
          >
            {testimonials.map((testimonial, index) => (
              <motion.div 
                key={index} 
                className="bg-white rounded-2xl p-8 shadow-lg"
                variants={fadeInUp}
                whileHover={{
                  y: -10,
                  boxShadow: "0 25px 50px rgba(0,0,0,0.1)",
                  transition: { duration: 0.3 }
                }}
              >
                <div className="flex items-center mb-6">
                  <motion.div 
                    className="w-16 h-16 bg-gradient-to-br from-blue-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xl"
                    whileHover={{ scale: 1.1 }}
                  >
                    {testimonial.name.charAt(0)}
                  </motion.div>
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-800">{testimonial.name}</h4>
                    <p className="text-gray-600">{testimonial.location}</p>
                  </div>
                </div>
                <motion.div 
                  className="flex mb-4"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{ delay: 0.1 * i }}
                    >
                      <FaStar className="text-yellow-400" />
                    </motion.div>
                  ))}
                </motion.div>
                <p className="text-gray-700 leading-relaxed italic">
                  "{testimonial.comment}"
                </p>
              </motion.div>
            ))}
          </motion.div>

          {/* Mobile View - Carousel */}
          <div className="md:hidden relative">
            <motion.div 
              className="overflow-hidden"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <motion.div 
                className="flex transition-transform duration-500 ease-in-out"
                animate={{ x: `-${currentTestimonial * 100}%` }}
              >
                {testimonials.map((testimonial, index) => (
                  <motion.div 
                    key={index} 
                    className="w-full flex-shrink-0 px-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      opacity: index === currentTestimonial ? 1 : 0.7,
                      scale: index === currentTestimonial ? 1 : 0.9
                    }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="bg-white rounded-2xl p-8 shadow-lg">
                      <div className="flex items-center mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                          {testimonial.name.charAt(0)}
                        </div>
                        <div className="ml-4">
                          <h4 className="font-bold text-gray-800">{testimonial.name}</h4>
                          <p className="text-gray-600">{testimonial.location}</p>
                        </div>
                      </div>
                      <div className="flex mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <FaStar key={i} className="text-yellow-400" />
                        ))}
                      </div>
                      <p className="text-gray-700 leading-relaxed italic">
                        "{testimonial.comment}"
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
            
            {/* Carousel Indicators */}
            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <motion.button
                  key={index}
                  className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                    index === currentTestimonial ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                  onClick={() => setCurrentTestimonial(index)}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <motion.footer 
        className="bg-gray-900 text-white py-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={fadeInUp}
      >
        <div className="container mx-auto px-4">
          <motion.div 
            className="grid md:grid-cols-4 gap-8"
            variants={staggerContainer}
          >
            {/* Company Info */}
            <motion.div variants={fadeInUp}>
              <h3 className="text-2xl font-bold mb-6 text-yellow-400">Bokori Island E-Ticket</h3>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Platform resmi untuk pemesanan tiket penyebrangan ke Pulau Bokori, Sulawesi Tenggara.
              </p>
              <motion.div 
                className="flex space-x-4"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.div variants={fadeInUp}>
                  <FaFacebook className="text-2xl hover:text-blue-400 cursor-pointer transition-colors" />
                </motion.div>
                <motion.div variants={fadeInUp}>
                  <FaInstagram className="text-2xl hover:text-pink-400 cursor-pointer transition-colors" />
                </motion.div>
                <motion.div variants={fadeInUp}>
                  <FaTwitter className="text-2xl hover:text-blue-300 cursor-pointer transition-colors" />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Quick Links */}
            <motion.div variants={fadeInUp}>
              <h4 className="text-xl font-semibold mb-6">Tautan Cepat</h4>
              <motion.ul 
                className="space-y-3"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.li variants={fadeInUp}>
                  <Link to="/login" className="text-gray-300 hover:text-yellow-400 transition-colors">Pesan Tiket</Link>
                </motion.li>
                <motion.li variants={fadeInUp}>
                  <Link to="/schedules" className="text-gray-300 hover:text-yellow-400 transition-colors">Jadwal Ferry</Link>
                </motion.li>
                <motion.li variants={fadeInUp}>
                  <a href="#about" className="text-gray-300 hover:text-yellow-400 transition-colors">Tentang Bokori</a>
                </motion.li>
                <motion.li variants={fadeInUp}>
                  <a href="#testimonials" className="text-gray-300 hover:text-yellow-400 transition-colors">Testimoni</a>
                </motion.li>
              </motion.ul>
            </motion.div>

            {/* Contact Info */}
            <motion.div variants={fadeInUp}>
              <h4 className="text-xl font-semibold mb-6">Kontak</h4>
              <motion.div 
                className="space-y-3"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.div className="flex items-center" variants={fadeInUp}>
                  <FaPhone className="mr-3 text-yellow-400" />
                  <span className="text-gray-300">+62 812-3456-7890</span>
                </motion.div>
                <motion.div className="flex items-center" variants={fadeInUp}>
                  <FaEnvelope className="mr-3 text-yellow-400" />
                  <span className="text-gray-300">info@bokorieticket.com</span>
                </motion.div>
                <motion.div className="flex items-start" variants={fadeInUp}>
                  <FaMapMarkerAlt className="mr-3 text-yellow-400 mt-1" />
                  <span className="text-gray-300">Pelabuhan Kendari, Sulawesi Tenggara</span>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Ferry Info */}
            <motion.div variants={fadeInUp}>
              <h4 className="text-xl font-semibold mb-6">Informasi Penyebrangan</h4>
              <motion.div 
                className="space-y-3 text-gray-300"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.p variants={fadeInUp}><strong className="text-yellow-400">Durasi:</strong> 45 menit</motion.p>
                <motion.p variants={fadeInUp}><strong className="text-yellow-400">Keberangkatan:</strong> 08:00 - 16:00</motion.p>
                <motion.p variants={fadeInUp}><strong className="text-yellow-400">Kapasitas:</strong> 50 penumpang</motion.p>
                <motion.p variants={fadeInUp}><strong className="text-yellow-400">Fasilitas:</strong> AC, Life Jacket, Toilet</motion.p>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div 
            className="border-t border-gray-700 mt-12 pt-8 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <p className="text-gray-400">
              © 2024 Bokori Island E-Ticket. Semua hak dilindungi undang-undang.
            </p>
          </motion.div>
        </div>
      </motion.footer>
    </div>
  );
};

export default LandingPage;