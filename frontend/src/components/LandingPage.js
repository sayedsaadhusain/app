import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { Calendar, Car, Shield, Clock, Phone, Mail, MapPin, Check, Star, MessageCircle, Award, Users, Globe, ChevronRight, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import BookingForm from './BookingForm';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const carTypes = [
  {
    name: 'Sedan',
    price: 2000,
    image: 'https://images.pexels.com/photos/100653/pexels-photo-100653.jpeg',
    features: ['4 Seater', 'AC', 'Music System', 'Perfect for Couples']
  },
  {
    name: 'SUV',
    price: 3500,
    image: 'https://images.pexels.com/photos/13044705/pexels-photo-13044705.jpeg',
    features: ['6-7 Seater', 'AC', 'Spacious', 'Ideal for Families']
  },
  {
    name: 'Luxury',
    price: 5000,
    image: 'https://images.pexels.com/photos/17915111/pexels-photo-17915111.jpeg',
    features: ['Premium Interior', 'AC', 'Top Comfort', 'VIP Experience']
  }
];

const popularDestinations = [
  { name: 'Gulmarg', distance: '50 km', image: 'https://images.pexels.com/photos/733745/pexels-photo-733745.jpeg' },
  { name: 'Pahalgam', distance: '95 km', image: 'https://images.pexels.com/photos/1591373/pexels-photo-1591373.jpeg' },
  { name: 'Sonamarg', distance: '80 km', image: 'https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg' },
  { name: 'Dal Lake', distance: '15 km', image: 'https://images.pexels.com/photos/1531660/pexels-photo-1531660.jpeg' }
];

const LandingPage = () => {
  const [selectedCar, setSelectedCar] = useState(carTypes[0]);
  const [days, setDays] = useState(1);
  const [totalPrice, setTotalPrice] = useState(2000);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      offset: 100
    });

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    calculatePrice();
  }, [selectedCar, days]);

  const calculatePrice = () => {
    let price = selectedCar.price * days;
    if (days > 7) {
      price = price * 0.9;
    }
    setTotalPrice(Math.round(price));
  };

  const handleBookNow = () => {
    if (days < 1) {
      toast.error('Please select at least 1 day');
      return;
    }
    setShowBookingForm(true);
  };

  const scrollToBooking = () => {
    document.getElementById('booking-section').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`} data-testid="navbar">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="bg-accent w-12 h-12 rounded-lg flex items-center justify-center">
                <Car className="text-white" size={24} />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${scrolled ? 'text-slate-900' : 'text-white'}`}>Kashmir Cabs</h1>
                <p className={`text-xs ${scrolled ? 'text-slate-600' : 'text-white/80'}`}>Your Travel Partner</p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#home" className={`font-medium transition-colors hover:text-accent ${scrolled ? 'text-slate-700' : 'text-white'}`}>Home</a>
              <a href="#booking-section" className={`font-medium transition-colors hover:text-accent ${scrolled ? 'text-slate-700' : 'text-white'}`}>Book Now</a>
              <a href="#destinations" className={`font-medium transition-colors hover:text-accent ${scrolled ? 'text-slate-700' : 'text-white'}`}>Destinations</a>
              <a href="#about" className={`font-medium transition-colors hover:text-accent ${scrolled ? 'text-slate-700' : 'text-white'}`}>About</a>
              <a href="#contact" className={`font-medium transition-colors hover:text-accent ${scrolled ? 'text-slate-700' : 'text-white'}`}>Contact</a>
              <Button onClick={scrollToBooking} className="shadow-lg hover:shadow-xl">Book Now</Button>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className={scrolled ? 'text-slate-900' : 'text-white'} /> : <Menu className={scrolled ? 'text-slate-900' : 'text-white'} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white rounded-lg shadow-xl p-4 mb-4">
              <div className="flex flex-col gap-4">
                <a href="#home" onClick={() => setMobileMenuOpen(false)} className="font-medium text-slate-700 hover:text-accent">Home</a>
                <a href="#booking-section" onClick={() => setMobileMenuOpen(false)} className="font-medium text-slate-700 hover:text-accent">Book Now</a>
                <a href="#destinations" onClick={() => setMobileMenuOpen(false)} className="font-medium text-slate-700 hover:text-accent">Destinations</a>
                <a href="#about" onClick={() => setMobileMenuOpen(false)} className="font-medium text-slate-700 hover:text-accent">About</a>
                <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="font-medium text-slate-700 hover:text-accent">Contact</a>
                <Button onClick={() => { scrollToBooking(); setMobileMenuOpen(false); }} className="w-full">Book Now</Button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3" data-testid="floating-actions">
        <a 
          href="https://wa.me/919999999999" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-green-500 hover:bg-green-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-110"
          data-testid="whatsapp-float-button"
        >
          <MessageCircle size={24} />
        </a>
        <a 
          href="tel:+919999999999"
          className="bg-accent hover:bg-accent/90 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-110"
          data-testid="call-float-button"
        >
          <Phone size={24} />
        </a>
      </div>

      {/* Hero Section */}
      <section id="home" className="hero-section" data-testid="hero-section">
        <img 
          src="https://images.pexels.com/photos/2123430/pexels-photo-2123430.jpeg" 
          alt="Kashmir Mountains"
          className="hero-bg"
        />
        <div className="hero-overlay"></div>
        
        <div className="hero-content w-full">
          <div className="text-center mb-12" data-aos="fade-up">
            <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-6 py-2 mb-6">
              <p className="text-white font-medium flex items-center gap-2">
                <Star className="text-yellow-400 fill-yellow-400" size={16} />
                Rated 4.8/5 by 500+ Happy Travelers
              </p>
            </div>
            <h1 className="text-5xl md:text-7xl font-medium tracking-tight text-white mb-6" data-testid="main-heading">
              Explore Kashmir<br />in Comfort
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto mb-8">
              Book your perfect ride for multi-day Kashmir tours. Professional drivers, transparent pricing, unforgettable journeys.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={scrollToBooking} size="lg" className="h-14 px-8 text-lg shadow-2xl hover:shadow-accent/50">
                Book Your Ride <ChevronRight className="ml-2" />
              </Button>
              <Button variant="secondary" size="lg" className="h-14 px-8 text-lg shadow-xl">
                <Phone className="mr-2" size={20} />
                Call Now
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-16" data-aos="fade-up" data-aos-delay="200">
            <div className="glass-card rounded-xl p-6 text-center">
              <Users className="text-accent mx-auto mb-2" size={32} />
              <h3 className="text-3xl font-bold text-slate-900">500+</h3>
              <p className="text-sm text-slate-600">Happy Customers</p>
            </div>
            <div className="glass-card rounded-xl p-6 text-center">
              <Car className="text-accent mx-auto mb-2" size={32} />
              <h3 className="text-3xl font-bold text-slate-900">50+</h3>
              <p className="text-sm text-slate-600">Fleet Vehicles</p>
            </div>
            <div className="glass-card rounded-xl p-6 text-center">
              <Globe className="text-accent mx-auto mb-2" size={32} />
              <h3 className="text-3xl font-bold text-slate-900">25+</h3>
              <p className="text-sm text-slate-600">Destinations</p>
            </div>
            <div className="glass-card rounded-xl p-6 text-center">
              <Award className="text-accent mx-auto mb-2" size={32} />
              <h3 className="text-3xl font-bold text-slate-900">10+</h3>
              <p className="text-sm text-slate-600">Years Experience</p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Section */}
      <section id="booking-section" className="section bg-gradient-to-b from-white to-slate-50" data-testid="booking-section">
        <div className="container">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-medium mb-4">Book Your Perfect Ride</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Select your car, choose dates, and get instant pricing. Simple, fast, and transparent.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 max-w-5xl mx-auto" data-aos="fade-up" data-aos-delay="200" data-testid="booking-calculator">
            {/* Car Selection */}
            <div className="mb-8">
              <Label className="text-base font-semibold mb-4 block">Select Car Type</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {carTypes.map((car, idx) => (
                  <div
                    key={car.name}
                    className={`car-card ${selectedCar.name === car.name ? 'selected' : ''}`}
                    onClick={() => setSelectedCar(car)}
                    data-testid={`car-card-${car.name.toLowerCase()}`}
                    data-aos="zoom-in"
                    data-aos-delay={idx * 100}
                  >
                    <div className="relative">
                      <img src={car.image} alt={car.name} className="car-image" />
                      {selectedCar.name === car.name && (
                        <div className="absolute top-2 right-2 bg-accent text-white rounded-full p-2">
                          <Check size={20} />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold mb-2">{car.name}</h3>
                      <p className="text-3xl font-bold text-accent mb-4">₹{car.price}<span className="text-sm font-normal">/day</span></p>
                      <ul className="space-y-2">
                        {car.features.map((feature, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                            <Check size={16} className="text-accent flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Days Selection */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div>
                <Label htmlFor="days" className="text-base font-semibold mb-2 block">Number of Days</Label>
                <Input
                  id="days"
                  type="number"
                  min="1"
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value) || 1)}
                  className="h-14 text-lg"
                  data-testid="days-input"
                />
                {days > 7 && (
                  <p className="text-sm text-green-600 mt-2 font-medium flex items-center gap-1">
                    <Check size={16} /> 10% discount applied for bookings over 7 days!
                  </p>
                )}
              </div>

              <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl p-6 flex flex-col justify-center">
                <p className="text-sm text-slate-600 mb-2">Estimated Total</p>
                <p className="text-4xl font-bold text-accent" data-testid="total-price">₹{totalPrice}</p>
                <p className="text-xs text-slate-500 mt-1">All inclusive • No hidden charges</p>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6">
              <h4 className="font-semibold mb-3">Price Breakdown</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Base Price ({days} days × ₹{selectedCar.price})</span>
                  <span className="font-semibold">₹{selectedCar.price * days}</span>
                </div>
                {days > 7 && (
                  <div className="flex justify-between items-center text-green-600">
                    <span className="text-sm">Discount (10%)</span>
                    <span className="font-semibold">- ₹{Math.round(selectedCar.price * days * 0.1)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Fuel charges included</span>
                  <Check size={14} className="text-green-600" />
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Professional driver included</span>
                  <Check size={14} className="text-green-600" />
                </div>
              </div>
            </div>

            <Button 
              className="w-full h-16 text-lg shadow-lg hover:shadow-xl" 
              onClick={handleBookNow}
              data-testid="book-now-button"
            >
              Book Now & Pay Online <ChevronRight className="ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section id="destinations" className="section bg-white" data-testid="destinations-section">
        <div className="container">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-medium mb-4">Popular Destinations</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover the most breathtaking locations in Kashmir with our reliable cab service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularDestinations.map((dest, idx) => (
              <div 
                key={dest.name}
                className="group relative overflow-hidden rounded-2xl cursor-pointer"
                data-aos="fade-up"
                data-aos-delay={idx * 100}
              >
                <img 
                  src={dest.image} 
                  alt={dest.name}
                  className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-2xl font-bold text-white mb-1">{dest.name}</h3>
                  <p className="text-white/80 text-sm mb-3">{dest.distance} from Srinagar</p>
                  <Button size="sm" variant="secondary" className="w-fit">
                    Book Ride <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Trust Section */}
      <section id="about" className="section bg-slate-50" data-testid="about-section">
        <div className="container">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-medium mb-6">Why Choose Kashmir Cabs?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your trusted partner for exploring the breathtaking beauty of Kashmir with comfort and reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Shield, title: 'Safe & Secure', desc: 'Professional drivers with verified licenses and clean records' },
              { icon: Clock, title: 'On-Time Service', desc: 'Punctual pickups and reliable service throughout your journey' },
              { icon: Car, title: 'Well-Maintained Fleet', desc: 'Clean, comfortable vehicles serviced regularly for your safety' },
              { icon: Check, title: 'Transparent Pricing', desc: 'No hidden charges, clear rental terms, instant fare estimates' }
            ].map((item, idx) => (
              <div 
                key={item.title}
                className="text-center group"
                data-aos="fade-up"
                data-aos-delay={idx * 100}
              >
                <div className="bg-accent/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-accent transition-colors duration-300">
                  <item.icon className="text-accent group-hover:text-white transition-colors duration-300" size={36} />
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section bg-white" data-testid="testimonials-section">
        <div className="container">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-medium mb-4">What Our Customers Say</h2>
            <p className="text-lg text-muted-foreground">Real reviews from real travelers</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Rahul Sharma', location: 'Delhi', initial: 'RS', rating: 5, review: 'Excellent service! The driver was professional and the car was clean. Made our Kashmir trip memorable. Highly recommended!' },
              { name: 'Priya Kapoor', location: 'Mumbai', initial: 'PK', rating: 5, review: 'Booked a 5-day tour with Kashmir Cabs. The booking process was smooth and prices were transparent. Worth every rupee!' },
              { name: 'Amit Verma', location: 'Bangalore', initial: 'AV', rating: 5, review: 'Perfect for families! Spacious SUV, courteous driver, and well-maintained vehicle. Will definitely book again.' }
            ].map((testimonial, idx) => (
              <div 
                key={testimonial.name}
                className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-lg transition-shadow"
                data-aos="fade-up"
                data-aos-delay={idx * 100}
              >
                <div className="flex items-center mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-accent to-accent/70 rounded-full flex items-center justify-center font-bold text-white mr-4 text-lg">
                    {testimonial.initial}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed">"{testimonial.review}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="section bg-gradient-to-r from-accent to-accent/80 text-white" data-aos="fade-up">
        <div className="container text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Explore Kashmir?</h2>
          <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
            Book your cab now and experience the beauty of Kashmir with comfort and style.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={scrollToBooking} size="lg" variant="secondary" className="h-14 px-10 text-lg shadow-xl">
              Book Now <ChevronRight className="ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-10 text-lg bg-white/10 border-white text-white hover:bg-white hover:text-accent">
              <Phone className="mr-2" /> Call +91 99999 99999
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section bg-white" data-testid="faq-section">
        <div className="container max-w-3xl">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-medium mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground">Everything you need to know</p>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4" data-aos="fade-up" data-aos-delay="200">
            <AccordionItem value="item-1" className="bg-slate-50 rounded-xl px-6 border-none">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                Who arranges food and stay for the driver?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                For multi-day bookings, the customer is responsible for the driver's food and basic accommodation. This is standard practice for day-wise rentals in Kashmir.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-slate-50 rounded-xl px-6 border-none">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                Are there any overtime charges?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Our day-wise rental includes up to 10 hours of service per day. Any usage beyond this will incur overtime charges of ₹200-300 per hour depending on the car type.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="bg-slate-50 rounded-xl px-6 border-none">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                What is your cancellation policy?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Cancellations made 48 hours before the booking date receive a full refund. Cancellations within 48 hours are subject to a 30% cancellation fee. No refunds for same-day cancellations.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="bg-slate-50 rounded-xl px-6 border-none">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                Is fuel included in the price?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Yes, all fuel costs are included in the rental price. You don't need to worry about any additional fuel charges.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="bg-slate-50 rounded-xl px-6 border-none">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                How do I receive my booking confirmation?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Once your payment is successful, you'll receive an instant confirmation via WhatsApp with all booking details including driver information and pickup time.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-white py-16" data-testid="footer">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-accent w-12 h-12 rounded-lg flex items-center justify-center">
                  <Car className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold">Kashmir Cabs</h3>
              </div>
              <p className="text-slate-300">
                Your trusted partner for comfortable and reliable cab rentals in Kashmir.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <div className="space-y-2">
                <a href="#home" className="block text-slate-300 hover:text-white transition-colors">Home</a>
                <a href="#booking-section" className="block text-slate-300 hover:text-white transition-colors">Book Now</a>
                <a href="#destinations" className="block text-slate-300 hover:text-white transition-colors">Destinations</a>
                <a href="#about" className="block text-slate-300 hover:text-white transition-colors">About Us</a>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Phone size={18} />
                  <a href="tel:+919999999999" className="text-slate-300 hover:text-white transition-colors">+91 99999 99999</a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} />
                  <a href="mailto:support@kashmircabs.com" className="text-slate-300 hover:text-white transition-colors">support@kashmircabs.com</a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={18} />
                  <span className="text-slate-300">Srinagar, Jammu & Kashmir</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Business Hours</h4>
              <p className="text-slate-300">
                24/7 Booking Support<br />
                Monday - Sunday<br />
                All Days of the Week
              </p>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-8 text-center text-slate-400">
            <p>© 2025 Kashmir Cabs. All rights reserved. Made with ❤️ in Kashmir</p>
          </div>
        </div>
      </footer>

      {/* Booking Form Dialog */}
      <Dialog open={showBookingForm} onOpenChange={setShowBookingForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Complete Your Booking</DialogTitle>
          </DialogHeader>
          <BookingForm 
            selectedCar={selectedCar}
            days={days}
            totalPrice={totalPrice}
            onSuccess={() => {
              setShowBookingForm(false);
              toast.success('Booking initiated! Complete payment to confirm.');
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LandingPage;