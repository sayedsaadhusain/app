import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Loader2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BookingForm = ({ selectedCar, days, totalPrice, onSuccess }) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    email: '',
    phone: '',
    start_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('919999999999');

  React.useEffect(() => {
    // Fetch WhatsApp number
    axios.get(`${API}/whatsapp-number`)
      .then(res => setWhatsappNumber(res.data.number))
      .catch(err => console.error('Error fetching WhatsApp number:', err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.customer_name || !formData.email || !formData.phone || !formData.start_date) {
      toast.error('Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      // Step 1: Create booking
      const bookingData = {
        customer_name: formData.customer_name,
        email: formData.email,
        phone: formData.phone,
        car_type: selectedCar.name,
        days: days,
        start_date: formData.start_date,
        total_amount: totalPrice * 100 // Convert to paise
      };

      const bookingResponse = await axios.post(`${API}/bookings`, bookingData);
      const booking = bookingResponse.data;

      // Step 2: Create Razorpay order
      const orderResponse = await axios.post(`${API}/create-order`, {
        amount: totalPrice * 100,
        booking_id: booking.id
      });

      const orderData = orderResponse.data;

      // Check if demo mode
      if (orderData.demo_mode) {
        // Demo mode - simulate payment success
        toast.info('Demo Mode: Simulating payment...', { duration: 2000 });
        
        setTimeout(async () => {
          try {
            // Simulate payment verification
            await axios.post(`${API}/verify-payment`, {
              razorpay_order_id: orderData.order_id,
              razorpay_payment_id: `pay_demo_${Date.now()}`,
              razorpay_signature: 'demo_signature',
              booking_id: booking.id
            });

            toast.success('Booking confirmed! (Demo Mode) Redirecting to WhatsApp...');
            
            const whatsappMessage = `Hi, I have completed my booking!\n\nBooking ID: ${booking.id}\nCar: ${selectedCar.name}\nDays: ${days}\nTotal: ₹${totalPrice}\nStart Date: ${formData.start_date}\n\nPlease confirm my booking.`;
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
            
            setTimeout(() => {
              window.open(whatsappUrl, '_blank');
              onSuccess();
            }, 1500);
          } catch (error) {
            toast.error('Booking verification failed');
          }
        }, 2000);
        
        setLoading(false);
        return;
      }

      // Step 3: Load Razorpay SDK (Real payment mode)
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway');
        setLoading(false);
        return;
      }

      // Step 4: Open Razorpay payment
      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Kashmir Cabs',
        description: `${selectedCar.name} - ${days} days`,
        order_id: orderData.order_id,
        handler: async function (response) {
          try {
            // Step 5: Verify payment
            await axios.post(`${API}/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              booking_id: booking.id
            });

            // Step 6: Show success and WhatsApp link
            toast.success('Payment successful! Redirecting to WhatsApp for confirmation...');
            
            const whatsappMessage = `Hi, I have completed my booking!\n\nBooking ID: ${booking.id}\nCar: ${selectedCar.name}\nDays: ${days}\nTotal: ₹${totalPrice}\nStart Date: ${formData.start_date}\n\nPlease confirm my booking.`;
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
            
            setTimeout(() => {
              window.open(whatsappUrl, '_blank');
              onSuccess();
            }, 1500);
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: formData.customer_name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#0ea5e9'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        toast.error('Payment failed. Please try again.');
      });
      
      razorpay.open();
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="booking-form">
      <div className="bg-slate-50 rounded-lg p-4 mb-4">
        <h3 className="font-semibold mb-2">Booking Summary</h3>
        <p className="text-sm text-muted-foreground">Car: {selectedCar.name}</p>
        <p className="text-sm text-muted-foreground">Days: {days}</p>
        <p className="text-lg font-bold text-accent mt-2">Total: ₹{totalPrice}</p>
      </div>

      <div>
        <Label htmlFor="customer_name">Full Name *</Label>
        <Input
          id="customer_name"
          name="customer_name"
          value={formData.customer_name}
          onChange={handleChange}
          required
          data-testid="customer-name-input"
        />
      </div>

      <div>
        <Label htmlFor="email">Email Address *</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
          data-testid="email-input"
        />
      </div>

      <div>
        <Label htmlFor="phone">Phone Number *</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          required
          data-testid="phone-input"
        />
      </div>

      <div>
        <Label htmlFor="start_date">Start Date *</Label>
        <Input
          id="start_date"
          name="start_date"
          type="date"
          value={formData.start_date}
          onChange={handleChange}
          min={new Date().toISOString().split('T')[0]}
          required
          data-testid="start-date-input"
        />
      </div>

      <Button 
        type="submit" 
        className="w-full h-12" 
        disabled={loading}
        data-testid="proceed-payment-button"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Proceed to Payment (₹${totalPrice})`
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground mt-2">
        Secure payment powered by Razorpay
      </p>
    </form>
  );
};

export default BookingForm;