import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Calendar, Car, Shield, Clock, Phone, Mail, MapPin, Check } from 'lucide-react';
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
    features: ['4 Seater', 'AC', 'Music System']
  },
  {
    name: 'SUV',
    price: 3500,
    image: 'https://images.pexels.com/photos/13044705/pexels-photo-13044705.jpeg',
    features: ['6-7 Seater', 'AC', 'Spacious', 'Premium']
  },
  {
    name: 'Luxury',
    price: 5000,
    image: 'https://images.pexels.com/photos/17915111/pexels-photo-17915111.jpeg',
    features: ['Premium Interior', 'AC', 'Top Comfort', 'VIP']
  }
];

const LandingPage = () => {
  const [selectedCar, setSelectedCar] = useState(carTypes[0]);
  const [days, setDays] = useState(1);
  const [totalPrice, setTotalPrice] = useState(2000);
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    calculatePrice();
  }, [selectedCar, days]);

  const calculatePrice = () => {
    let price = selectedCar.price * days;
    // Apply 10% discount for bookings > 7 days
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

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section" data-testid="hero-section">
        <img 
          src="https://images.pexels.com/photos/2123430/pexels-photo-2123430.jpeg" 
          alt="Kashmir Mountains"
          className="hero-bg"
        />
        <div className="hero-overlay"></div>
        
        <div className="hero-content w-full">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-medium tracking-tight text-white mb-6" data-testid="main-heading">
              Explore Kashmir<br />in Comfort
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
              Book your perfect ride for multi-day Kashmir tours. Professional drivers, transparent pricing, unforgettable journeys.
            </p>
          </div>

          {/* Booking Calculator */}
          <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto" data-testid="booking-calculator">
            <h2 className="text-2xl md:text-3xl font-medium mb-8 text-center">Book Your Ride</h2>
            
            {/* Car Selection */}
            <div className="mb-8">
              <Label className="text-base font-semibold mb-4 block">Select Car Type</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {carTypes.map((car) => (
                  <div
                    key={car.name}
                    className={`car-card ${selectedCar.name === car.name ? 'selected' : ''}`}
                    onClick={() => setSelectedCar(car)}
                    data-testid={`car-card-${car.name.toLowerCase()}`}
                  >
                    <img src={car.image} alt={car.name} className="car-image" />
                    <div className="p-4">
                      <h3 className="text-xl font-semibold mb-2">{car.name}</h3>
                      <p className="text-2xl font-bold text-accent mb-3">₹{car.price}<span className="text-sm font-normal">/day</span></p>
                      <ul className="space-y-1">
                        {car.features.map((feature, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                            <Check size={16} className="text-accent" />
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
            <div className="mb-8">
              <Label htmlFor="days" className="text-base font-semibold mb-2 block">Number of Days</Label>
              <Input
                id="days"
                type="number"
                min="1"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value) || 1)}
                className="h-12 text-lg"
                data-testid="days-input"
              />
              {days > 7 && (
                <p className="text-sm text-green-600 mt-2 font-medium">🎉 10% discount applied for bookings over 7 days!</p>
              )}
            </div>

            {/* Price Display */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-lg">Base Price ({days} days × ₹{selectedCar.price})</span>
                <span className="text-lg font-semibold">₹{selectedCar.price * days}</span>
              </div>
              {days > 7 && (
                <div className="flex justify-between items-center mb-2 text-green-600">
                  <span className="text-sm">Discount (10%)</span>
                  <span className="text-sm font-semibold">- ₹{Math.round(selectedCar.price * days * 0.1)}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">Estimated Total</span>
                  <span className="text-3xl font-bold text-accent" data-testid="total-price">₹{totalPrice}</span>
                </div>
              </div>
            </div>

            <Button 
              className="w-full h-14 text-lg" 
              onClick={handleBookNow}
              data-testid="book-now-button"
            >
              Book Now & Pay Online
            </Button>
          </div>
        </div>
      </section>

      {/* About & Trust Section */}
      <section className="section bg-white" data-testid="about-section">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-medium mb-6">Why Choose Kashmir Cabs?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your trusted partner for exploring the breathtaking beauty of Kashmir with comfort and reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="text-accent" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Safe & Secure</h3>
              <p className="text-muted-foreground">Professional drivers with verified licenses and clean records</p>
            </div>

            <div className="text-center">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-accent" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">On-Time Service</h3>
              <p className="text-muted-foreground">Punctual pickups and reliable service throughout your journey</p>
            </div>

            <div className="text-center">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="text-accent" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Well-Maintained Fleet</h3>
              <p className="text-muted-foreground">Clean, comfortable vehicles serviced regularly for your safety</p>
            </div>

            <div className="text-center">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="text-accent" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Transparent Pricing</h3>
              <p className="text-muted-foreground">No hidden charges, clear rental terms, instant fare estimates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section bg-slate-50" data-testid="testimonials-section">
        <div className="container">
          <h2 className="text-3xl md:text-5xl font-medium text-center mb-16">What Our Customers Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center font-bold text-accent mr-3">
                  RS
                </div>
                <div>
                  <h4 className="font-semibold">Rahul Sharma</h4>
                  <p className="text-sm text-muted-foreground">Delhi</p>
                </div>
              </div>
              <p className="text-muted-foreground">
                "Excellent service! The driver was professional and the car was clean. Made our Kashmir trip memorable. Highly recommended!"
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center font-bold text-accent mr-3">
                  PK
                </div>
                <div>
                  <h4 className="font-semibold">Priya Kapoor</h4>
                  <p className="text-sm text-muted-foreground">Mumbai</p>
                </div>
              </div>
              <p className="text-muted-foreground">
                "Booked a 5-day tour with Kashmir Cabs. The booking process was smooth and prices were transparent. Worth every rupee!"
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center font-bold text-accent mr-3">
                  AV
                </div>
                <div>
                  <h4 className="font-semibold">Amit Verma</h4>
                  <p className="text-sm text-muted-foreground">Bangalore</p>
                </div>
              </div>
              <p className="text-muted-foreground">
                "Perfect for families! Spacious SUV, courteous driver, and well-maintained vehicle. Will definitely book again."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section bg-white" data-testid="faq-section">
        <div className="container max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-medium text-center mb-16">Frequently Asked Questions</h2>
          
          <Accordion type="single" collapsible className="space-y-4">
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
      <footer className="bg-slate-900 text-white py-12" data-testid="footer">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">Kashmir Cabs</h3>
              <p className="text-slate-300">
                Your trusted partner for comfortable and reliable cab rentals in Kashmir.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Phone size={18} />
                  <a href="tel:+919999999999" className="text-slate-300 hover:text-white">+91 99999 99999</a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} />
                  <a href="mailto:support@kashmircabs.com" className="text-slate-300 hover:text-white">support@kashmircabs.com</a>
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

          <div className="border-t border-slate-700 pt-6 text-center text-slate-400">
            <p>© 2025 Kashmir Cabs. All rights reserved.</p>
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