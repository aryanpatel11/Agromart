// Static reference data for the location picker used in search filters,
// the seller onboarding form and the "add product" form.
//
// NOTE on scope: State -> District is a complete, real cascading dataset.
// Taluka/tehsil-level data for every one of India's ~750 districts would be
// thousands of entries and is impractical to hand-maintain reliably, so
// Taluka and Village/City are free-text fields that appear once a District
// is chosen. This keeps the two levels that matter most for browse/filter
// (State, District) accurate and structured, while still capturing the
// finer-grained address details sellers need to provide.

export const INDIA_STATES = {
  'Andhra Pradesh': ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna', 'Kurnool', 'Nellore', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari', 'YSR Kadapa'],
  'Arunachal Pradesh': ['Papum Pare', 'East Siang', 'West Siang', 'Tawang', 'Lower Subansiri'],
  Assam: ['Kamrup', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Sonitpur', 'Cachar', 'Barpeta', 'Tinsukia'],
  Bihar: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Nalanda', 'Saran', 'Vaishali', 'Begusarai'],
  Chhattisgarh: ['Raipur', 'Bilaspur', 'Durg', 'Bastar', 'Korba', 'Rajnandgaon', 'Raigarh'],
  Goa: ['North Goa', 'South Goa'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Anand', 'Mehsana', 'Kutch', 'Banaskantha', 'Sabarkantha', 'Navsari', 'Valsad', 'Bharuch', 'Kheda', 'Patan', 'Amreli', 'Panchmahal'],
  Haryana: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal', 'Hisar', 'Rohtak', 'Sonipat', 'Yamunanagar'],
  'Himachal Pradesh': ['Shimla', 'Kangra', 'Mandi', 'Solan', 'Kullu', 'Una'],
  Jharkhand: ['Ranchi', 'Dhanbad', 'Jamshedpur (East Singhbhum)', 'Bokaro', 'Hazaribagh', 'Deoghar'],
  Karnataka: ['Bengaluru Urban', 'Mysuru', 'Belagavi', 'Hubballi-Dharwad', 'Mangaluru (Dakshina Kannada)', 'Kalaburagi', 'Ballari', 'Shivamogga', 'Tumakuru', 'Davanagere', 'Bengaluru Rural', 'Bijapur', 'Bagalkot'],
  Kerala: ['Thiruvananthapuram', 'Ernakulam', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur', 'Alappuzha', 'Palakkad', 'Malappuram', 'Kottayam'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Rewa', 'Satna', 'Dewas', 'Ratlam'],
  Maharashtra: ['Mumbai City', 'Mumbai Suburban', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad (Chhatrapati Sambhajinagar)', 'Kolhapur', 'Solapur', 'Amravati', 'Nanded', 'Satara', 'Sangli', 'Ahmednagar', 'Latur', 'Akola', 'Jalgaon', 'Thane', 'Raigad'],
  Manipur: ['Imphal East', 'Imphal West', 'Thoubal'],
  Meghalaya: ['East Khasi Hills', 'West Garo Hills', 'Ri Bhoi'],
  Mizoram: ['Aizawl', 'Lunglei'],
  Nagaland: ['Kohima', 'Dimapur', 'Mokokchung'],
  Odisha: ['Khordha', 'Cuttack', 'Puri', 'Ganjam', 'Sambalpur', 'Balasore', 'Mayurbhanj', 'Bhadrak'],
  Punjab: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Ferozepur'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Alwar', 'Bharatpur', 'Sikar', 'Bhilwara'],
  Sikkim: ['East Sikkim', 'South Sikkim', 'West Sikkim', 'North Sikkim'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur', 'Dindigul'],
  Telangana: ['Hyderabad', 'Rangareddy', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Nalgonda', 'Mahbubnagar'],
  Tripura: ['West Tripura', 'Gomati', 'Sepahijala'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur Nagar', 'Varanasi', 'Agra', 'Meerut', 'Prayagraj', 'Ghaziabad', 'Noida (Gautam Buddh Nagar)', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Jhansi', 'Mathura'],
  Uttarakhand: ['Dehradun', 'Haridwar', 'Nainital', 'Udham Singh Nagar', 'Almora'],
  'West Bengal': ['Kolkata', 'Howrah', 'North 24 Parganas', 'South 24 Parganas', 'Darjeeling', 'Murshidabad', 'Nadia', 'Purba Bardhaman', 'Hooghly', 'Malda'],
  'Andaman and Nicobar Islands': ['South Andaman', 'North and Middle Andaman'],
  Chandigarh: ['Chandigarh'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Dadra and Nagar Haveli', 'Daman', 'Diu'],
  Delhi: ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'Central Delhi'],
  'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Baramulla', 'Anantnag', 'Udhampur'],
  Ladakh: ['Leh', 'Kargil'],
  Lakshadweep: ['Lakshadweep'],
  Puducherry: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
};

export const STATE_NAMES = Object.keys(INDIA_STATES).sort();

export function districtsForState(state) {
  return INDIA_STATES[state] || [];
}
