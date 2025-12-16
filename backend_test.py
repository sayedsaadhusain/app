import requests
import sys
import json
from datetime import datetime, timedelta

class KashmirCabAPITester:
    def __init__(self, base_url="https://kashmir-cabs.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.booking_id = None

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "status": "PASSED" if success else "FAILED",
            "details": details
        })

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.base_url}/", timeout=10)
            success = response.status_code == 200 and "Kashmir Cab Rental API" in response.json().get("message", "")
            self.log_test("API Root Endpoint", success, f"Status: {response.status_code}")
            return success
        except Exception as e:
            self.log_test("API Root Endpoint", False, str(e))
            return False

    def test_whatsapp_number(self):
        """Test WhatsApp number endpoint"""
        try:
            response = requests.get(f"{self.base_url}/whatsapp-number", timeout=10)
            success = response.status_code == 200 and "number" in response.json()
            details = f"Status: {response.status_code}, Number: {response.json().get('number', 'N/A')}"
            self.log_test("WhatsApp Number Endpoint", success, details)
            return success
        except Exception as e:
            self.log_test("WhatsApp Number Endpoint", False, str(e))
            return False

    def test_create_booking(self):
        """Test booking creation"""
        try:
            booking_data = {
                "customer_name": "Test Customer",
                "email": "test@example.com",
                "phone": "9999999999",
                "car_type": "Sedan",
                "days": 3,
                "start_date": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
                "total_amount": 600000  # 6000 rupees in paise
            }
            
            response = requests.post(
                f"{self.base_url}/bookings", 
                json=booking_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                booking = response.json()
                self.booking_id = booking.get("id")
                success = all(key in booking for key in ["id", "customer_name", "email", "payment_status"])
                details = f"Status: {response.status_code}, Booking ID: {self.booking_id}"
            else:
                success = False
                details = f"Status: {response.status_code}, Response: {response.text}"
            
            self.log_test("Create Booking", success, details)
            return success
        except Exception as e:
            self.log_test("Create Booking", False, str(e))
            return False

    def test_get_booking(self):
        """Test booking retrieval"""
        if not self.booking_id:
            self.log_test("Get Booking", False, "No booking ID available")
            return False
        
        try:
            response = requests.get(f"{self.base_url}/bookings/{self.booking_id}", timeout=10)
            success = response.status_code == 200 and response.json().get("id") == self.booking_id
            details = f"Status: {response.status_code}"
            self.log_test("Get Booking", success, details)
            return success
        except Exception as e:
            self.log_test("Get Booking", False, str(e))
            return False

    def test_create_order(self):
        """Test Razorpay order creation"""
        if not self.booking_id:
            self.log_test("Create Razorpay Order", False, "No booking ID available")
            return False
        
        try:
            order_data = {
                "amount": 600000,  # 6000 rupees in paise
                "booking_id": self.booking_id
            }
            
            response = requests.post(
                f"{self.base_url}/create-order",
                json=order_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                order = response.json()
                success = all(key in order for key in ["order_id", "amount", "currency", "key_id"])
                details = f"Status: {response.status_code}, Order ID: {order.get('order_id', 'N/A')}"
            else:
                success = False
                details = f"Status: {response.status_code}, Response: {response.text}"
            
            self.log_test("Create Razorpay Order", success, details)
            return success
        except Exception as e:
            self.log_test("Create Razorpay Order", False, str(e))
            return False

    def test_verify_payment_invalid(self):
        """Test payment verification with invalid data (should fail)"""
        if not self.booking_id:
            self.log_test("Verify Payment (Invalid)", False, "No booking ID available")
            return False
        
        try:
            verification_data = {
                "razorpay_order_id": "invalid_order_id",
                "razorpay_payment_id": "invalid_payment_id", 
                "razorpay_signature": "invalid_signature",
                "booking_id": self.booking_id
            }
            
            response = requests.post(
                f"{self.base_url}/verify-payment",
                json=verification_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            # This should fail with 400 status code
            success = response.status_code == 400
            details = f"Status: {response.status_code} (Expected 400 for invalid data)"
            self.log_test("Verify Payment (Invalid)", success, details)
            return success
        except Exception as e:
            self.log_test("Verify Payment (Invalid)", False, str(e))
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Kashmir Cab API Tests...")
        print(f"🔗 Testing API at: {self.base_url}")
        print("=" * 50)
        
        # Test basic endpoints first
        self.test_api_root()
        self.test_whatsapp_number()
        
        # Test booking flow
        self.test_create_booking()
        self.test_get_booking()
        self.test_create_order()
        self.test_verify_payment_invalid()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return False

def main():
    tester = KashmirCabAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': f"{tester.tests_passed}/{tester.tests_run} tests passed",
            'success_rate': f"{(tester.tests_passed/tester.tests_run)*100:.1f}%",
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())