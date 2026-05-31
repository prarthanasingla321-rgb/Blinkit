import React, { useState, useEffect } from 'react';
import { 
  Search, ShoppingCart, Locate, Brain, HelpCircle, ChevronRight, 
  Sparkles, Check, Trash2, Calendar, MapPin, Truck, ShieldCheck, 
  ArrowLeft, RefreshCw, X, AlertCircle, ShoppingBag, Eye, Map, Compass 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, InventoryItem, CartItem, OrderGroup, Coords, Shop } from '../types';
import { APIProvider, Map as GoogleMapsWidget, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';

interface BuyerDashboardProps {
  buyerName: string;
  onLogout: () => void;
}

export default function BuyerDashboard({ buyerName, onLogout }: BuyerDashboardProps) {
  const [selectedState, setSelectedState] = useState<string>("Maharashtra");
  const [selectedCity, setSelectedCity] = useState<string>("Mumbai");

  const CITY_CONFIGS: Record<string, {
    name: string;
    lat: number;
    lng: number;
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
    suburbs: string[];
    coastlinePath: string;
  }[]> = {
    "Andhra Pradesh": [
      {
        name: "Visakhapatnam",
        lat: 17.6868,
        lng: 83.2185,
        minLat: 17.6300,
        maxLat: 17.7500,
        minLng: 83.1500,
        maxLng: 83.3000,
        suburbs: ["Gajuwaka", "Madhurawada", "MVP Colony", "Seethammadhara", "Rushikonda", "Dwaraka Nagar"],
        coastlinePath: "M10,120 Q60,110 120,130 T230,110 L240,240 L0,240 Z"
      },
      {
        name: "Vijayawada",
        lat: 16.5062,
        lng: 80.6480,
        minLat: 16.4500,
        maxLat: 16.5500,
        minLng: 80.5800,
        maxLng: 80.7200,
        suburbs: ["Benz Circle", "Governorpet", "Moghalrajpuram", "Patamata", "Gunadala", "Gandhinagar"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Arunachal Pradesh": [
      {
        name: "Itanagar",
        lat: 27.0844,
        lng: 93.6053,
        minLat: 27.0200,
        maxLat: 27.1400,
        minLng: 93.5200,
        maxLng: 93.6800,
        suburbs: ["Ganga Market", "Vivek Vihar", "Niti Vihar", "Chimpu", "Senki View", "Sector C"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Assam": [
      {
        name: "Guwahati",
        lat: 26.1158,
        lng: 91.7086,
        minLat: 26.0500,
        maxLat: 26.1800,
        minLng: 91.6000,
        maxLng: 91.8000,
        suburbs: ["Dispur", "Paltan Bazaar", "Ganeshguri", "Uzan Bazaar", "Beltola", "Khanapara"],
        coastlinePath: "M10,120 Q60,110 120,130 T230,110 L240,240 L0,240 Z"
      }
    ],
    "Bihar": [
      {
        name: "Patna",
        lat: 25.5941,
        lng: 85.1376,
        minLat: 25.5300,
        maxLat: 25.6500,
        minLng: 85.0500,
        maxLng: 85.2200,
        suburbs: ["Kankarbagh", "Patliputra Colony", "Fraser Road", "Rajendra Nagar", "Anisabad", "Danapur"],
        coastlinePath: "M200,0 L180,60 Q170,120 190,170 T160,240 L240,240 L240,0 Z"
      }
    ],
    "Chandigarh": [
      {
        name: "Chandigarh",
        lat: 30.7333,
        lng: 76.7794,
        minLat: 30.6700,
        maxLat: 30.8000,
        minLng: 76.7000,
        maxLng: 76.8600,
        suburbs: ["Sector 17", "Sector 35", "Sector 8", "Sector 22", "Sector 15", "Manimajra"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Chhattisgarh": [
      {
        name: "Raipur",
        lat: 21.2514,
        lng: 81.6296,
        minLat: 21.1800,
        maxLat: 21.3200,
        minLng: 81.5500,
        maxLng: 81.7200,
        suburbs: ["Shankar Nagar", "Devendra Nagar", "Pandri", "Tatibandh", "Phool Chowk", "Saddu"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Delhi NCR": [
      {
        name: "New Delhi",
        lat: 28.6139,
        lng: 77.2090,
        minLat: 28.5200,
        maxLat: 28.7200,
        minLng: 77.1000,
        maxLng: 77.3000,
        suburbs: ["Connaught Place", "Saket", "Vasant Kunj", "Rajouri Garden", "Chanakyapuri", "Dwarka"],
        coastlinePath: "M200,0 L180,60 Q170,120 190,170 T160,240 L240,240 L240,0 Z"
      }
    ],
    "Goa": [
      {
        name: "Panaji",
        lat: 15.4909,
        lng: 73.8278,
        minLat: 15.4200,
        maxLat: 15.5500,
        minLng: 73.7400,
        maxLng: 73.9000,
        suburbs: ["Fontainhas", "Miramar", "Altinho", "Dona Paula", "Chogm Road", "Caranzalem"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      }
    ],
    "Gujarat": [
      {
        name: "Ahmedabad",
        lat: 23.0225,
        lng: 72.5714,
        minLat: 22.9500,
        maxLat: 23.1000,
        minLng: 72.4800,
        maxLng: 72.6600,
        suburbs: ["Satellite", "C G Road", "Vastrapur", "Bodakdev", "Maninagar", "Prahlad Nagar"],
        coastlinePath: "M10,120 Q60,110 120,130 T230,110 L240,240 L0,240 Z"
      },
      {
        name: "Surat",
        lat: 21.1702,
        lng: 72.8311,
        minLat: 21.1000,
        maxLat: 21.2400,
        minLng: 72.7400,
        maxLng: 72.9200,
        suburbs: ["Adajan", "Varachha", "Piplod", "Vesu", "Katargam", "Athwa Lines"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      }
    ],
    "Haryana": [
      {
        name: "Gurugram",
        lat: 28.4595,
        lng: 77.0266,
        minLat: 28.3800,
        maxLat: 28.5200,
        minLng: 76.9200,
        maxLng: 77.1200,
        suburbs: ["DLF Phase 3", "Sohna Road", "Sector 56", "Golf Course Road", "Huda City Centre", "Palam Vihar"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Himachal Pradesh": [
      {
        name: "Shimla",
        lat: 31.1048,
        lng: 77.1734,
        minLat: 31.0400,
        maxLat: 31.1600,
        minLng: 77.1000,
        maxLng: 77.2400,
        suburbs: ["Mall Road", "Chotta Shimla", "Sanjauli", "Kasumpti", "New Shimla", "Summer Hill"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Jammu & Kashmir": [
      {
        name: "Srinagar",
        lat: 34.0837,
        lng: 74.7973,
        minLat: 34.0000,
        maxLat: 34.1500,
        minLng: 74.7000,
        maxLng: 74.9000,
        suburbs: ["Lal Chowk", "Rajbagh", "Sonwar", "Hazratbal", "Karan Nagar", "Nishat"],
        coastlinePath: "M10,120 Q60,110 120,130 T230,110 L240,240 L0,240 Z"
      }
    ],
    "Jharkhand": [
      {
        name: "Ranchi",
        lat: 23.3441,
        lng: 85.3096,
        minLat: 23.2700,
        maxLat: 23.4100,
        minLng: 85.2200,
        maxLng: 85.3900,
        suburbs: ["Lalpur", "Doranda", "Kanke Road", "Harmu Colony", "Bariatu", "Hatse"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Karnataka": [
      {
        name: "Bangalore",
        lat: 12.9716,
        lng: 77.5946,
        minLat: 12.8700,
        maxLat: 13.0700,
        minLng: 77.4800,
        maxLng: 77.7200,
        suburbs: ["Koramangala", "Indiranagar", "Jayanagar", "Whitefield", "HSR Layout", "Malleshwaram"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      },
      {
        name: "Mysore",
        lat: 12.2958,
        lng: 76.6394,
        minLat: 12.2300,
        maxLat: 12.3600,
        minLng: 76.5600,
        maxLng: 76.7100,
        suburbs: ["Gokulam", "Vidyaranyapuram", "Jayalakshmipuram", "Kuvempunagar", "JP Nagar", "Siddhartha Layout"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Kerala": [
      {
        name: "Kochi",
        lat: 9.9312,
        lng: 76.2673,
        minLat: 9.8500,
        maxLat: 10.0100,
        minLng: 76.1800,
        maxLng: 76.3500,
        suburbs: ["Kadavanthra", "Edappally", "Fort Kochi", "Kakkanad", "Vyttila", "Panampilly Nagar"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      },
      {
        name: "Trivandrum",
        lat: 8.5241,
        lng: 76.9366,
        minLat: 8.4500,
        maxLat: 8.6000,
        minLng: 76.8500,
        maxLng: 77.0200,
        suburbs: ["Palayam", "Vazhuthacaud", "Kowdiar", "Kazhakkoottam", "Sreekaryam", "Pattom"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      }
    ],
    "Madhya Pradesh": [
      {
        name: "Indore",
        lat: 22.7196,
        lng: 75.8577,
        minLat: 22.6500,
        maxLat: 22.7900,
        minLng: 75.7600,
        maxLng: 75.9500,
        suburbs: ["Vijay Nagar", "Palasia", "Rajendra Nagar", "Sakit Ganj", "Annapurna", "Bhawarkua"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      },
      {
        name: "Bhopal",
        lat: 23.2599,
        lng: 77.4126,
        minLat: 23.1800,
        maxLat: 23.3300,
        minLng: 77.3200,
        maxLng: 77.5000,
        suburbs: ["Arera Colony", "MP Nagar", "Kolar Road", "TT Nagar", "Hajrat Nizamuddin", "Bairagarh"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Maharashtra": [
      {
        name: "Mumbai",
        lat: 19.0760,
        lng: 72.8777,
        minLat: 19.0000,
        maxLat: 19.1400,
        minLng: 72.8000,
        maxLng: 72.9200,
        suburbs: ["Bandra West", "Bandra East", "Khar West", "Andheri East", "Andheri West", "Dadar"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      },
      {
        name: "Pune",
        lat: 18.5204,
        lng: 73.8567,
        minLat: 18.4500,
        maxLat: 18.6000,
        minLng: 73.7500,
        maxLng: 73.9500,
        suburbs: ["Koregaon Park", "Kothrud", "Aundh", "Shivajinagar", "Viman Nagar", "Hinjawadi"],
        coastlinePath: "M10,120 Q60,110 120,130 T230,110 L240,240 L0,240 Z"
      },
      {
        name: "Nagpur",
        lat: 21.1458,
        lng: 79.0882,
        minLat: 21.0700,
        maxLat: 21.2200,
        minLng: 78.9900,
        maxLng: 79.1800,
        suburbs: ["Dharampeth", "Ramdaspeth", "Sadar", "Wardhaman Nagar", "Trimurti Nagar", "Chhapru Nagar"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Manipur": [
      {
        name: "Imphal",
        lat: 24.8170,
        lng: 93.9368,
        minLat: 24.7500,
        maxLat: 24.8800,
        minLng: 93.8500,
        maxLng: 94.0200,
        suburbs: ["Khuman Lampak", "Thangmeiband", "Mantripukhri", "Keishampat", "Uripok", "Lairikyengbam"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Meghalaya": [
      {
        name: "Shillong",
        lat: 25.5788,
        lng: 91.8933,
        minLat: 25.5100,
        maxLat: 25.6400,
        minLng: 91.8100,
        maxLng: 91.9700,
        suburbs: ["Police Bazar", "Laitumkhrah", "Nongthymmai", "Mawlai", "Rynjah", "Laband"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Mizoram": [
      {
        name: "Aizawl",
        lat: 23.7271,
        lng: 92.7176,
        minLat: 23.6600,
        maxLat: 23.7900,
        minLng: 92.6400,
        maxLng: 92.7900,
        suburbs: ["Bazar Bungkawn", "Tuikual", "Chaltlang", "Mission Veng", "Zarkawt", "Khatla"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Nagaland": [
      {
        name: "Kohima",
        lat: 25.6751,
        lng: 94.1086,
        minLat: 25.6000,
        maxLat: 25.7400,
        minLng: 94.0300,
        maxLng: 94.1800,
        suburbs: ["High School Junction", "BOC Junction", "Midland Colony", "PR Hill", "New Reserve", "Lerie"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Odisha": [
      {
        name: "Bhubaneswar",
        lat: 20.2961,
        lng: 85.8245,
        minLat: 20.2200,
        maxLat: 20.3600,
        minLng: 85.7300,
        maxLng: 85.9100,
        suburbs: ["Chandrasekharpur", "Patia", "Nayapalli", "Saheed Nagar", "Khandagiri", "Jayadev Vihar"],
        coastlinePath: "M10,120 Q60,110 120,130 T230,110 L240,240 L0,240 Z"
      }
    ],
    "Puducherry": [
      {
        name: "Puducherry",
        lat: 11.9416,
        lng: 79.8083,
        minLat: 11.8800,
        maxLat: 12.0000,
        minLng: 79.7400,
        maxLng: 79.8700,
        suburbs: ["White Town", "Heritage Town", "Nellitope", "Lawspet", "Kalapet", "Mudaliarpet"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      }
    ],
    "Punjab": [
      {
        name: "Amritsar",
        lat: 31.6340,
        lng: 74.8723,
        minLat: 31.5600,
        maxLat: 31.7000,
        minLng: 74.7800,
        maxLng: 74.9600,
        suburbs: ["Ranjit Avenue", "Medical Enclave", "Golden Temple area", "Lawrence Road", "Putligarh", "Mall Road"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Rajasthan": [
      {
        name: "Jaipur",
        lat: 26.9124,
        lng: 75.7873,
        minLat: 26.8300,
        maxLat: 26.9900,
        minLng: 75.6900,
        maxLng: 75.8800,
        suburbs: ["C-Scheme", "Malviya Nagar", "Vaishali Nagar", "Raja Park", "Mansarovar", "Jagatpura"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Sikkim": [
      {
        name: "Gangtok",
        lat: 27.3314,
        lng: 88.6138,
        minLat: 27.2700,
        maxLat: 27.3900,
        minLng: 88.5400,
        maxLng: 88.6800,
        suburbs: ["M G Marg", "Deorali", "Tadong", "Arithang", "Development Area", "Sichey"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Tamil Nadu": [
      {
        name: "Chennai",
        lat: 13.0827,
        lng: 80.2707,
        minLat: 12.9800,
        maxLat: 13.1800,
        minLng: 80.1800,
        maxLng: 80.3200,
        suburbs: ["Adyar", "Mylapore", "T Nagar", "Nungambakkam", "Velachery", "Anna Nagar"],
        coastlinePath: "M30,10 C55,20 100,5 125,35 C150,65 140,115 135,145 C130,175 115,205 95,225 C75,240 45,245 25,235 C15,220 10,185 20,170 C40,140 35,100 20,80 Z"
      }
    ],
    "Telangana": [
      {
        name: "Hyderabad",
        lat: 17.3850,
        lng: 78.4867,
        minLat: 17.2800,
        maxLat: 17.4800,
        minLng: 78.3500,
        maxLng: 78.6000,
        suburbs: ["Gachibowli", "Jubilee Hills", "Banjara Hills", "Madhapur", "Begumpet", "Secunderabad"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Tripura": [
      {
        name: "Agartala",
        lat: 23.8315,
        lng: 91.2868,
        minLat: 23.7600,
        maxLat: 23.9000,
        minLng: 91.2100,
        maxLng: 91.3600,
        suburbs: ["Banamalipur", "Radhanagar", "Ramnagar", "Kunjaban", "Shibnagar", "Indranagar"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "Uttar Pradesh": [
      {
        name: "Lucknow",
        lat: 26.8467,
        lng: 80.9462,
        minLat: 26.7700,
        maxLat: 26.9200,
        minLng: 80.8500,
        maxLng: 81.0400,
        suburbs: ["Hazratganj", "Gomti Nagar", "Aliganj", "Indira Nagar", "Charbagh", "Jankipuram"],
        coastlinePath: "M200,0 L180,60 Q170,120 190,170 T160,240 L240,240 L240,0 Z"
      },
      {
        name: "Noida",
        lat: 28.5355,
        lng: 77.3910,
        minLat: 28.4600,
        maxLat: 28.6100,
        minLng: 77.2900,
        maxLng: 77.4900,
        suburbs: ["Sector 62", "Sector 50", "Sector 18", "Sector 15", "Sector 137", "Sector 76"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ],
    "Uttarakhand": [
      {
        name: "Dehradun",
        lat: 30.3165,
        lng: 78.0322,
        minLat: 30.2400,
        maxLat: 30.3900,
        minLng: 77.9400,
        maxLng: 78.1200,
        suburbs: ["Rajpur Road", "Dehradun Cantt", "Dalanwala", "Patel Nagar", "Race Course", "Vasant Vihar"],
        coastlinePath: "M50,80 Q120,40 200,80 T150,180 Q80,210 50,140 Z"
      }
    ],
    "West Bengal": [
      {
        name: "Kolkata",
        lat: 22.5726,
        lng: 88.3639,
        minLat: 22.4800,
        maxLat: 22.6600,
        minLng: 88.2700,
        maxLng: 88.4600,
        suburbs: ["Salt Lake", "Park Street", "Ballygunge", "Alipore", "New Town", "Behala"],
        coastlinePath: "M200,0 L180,60 Q170,120 190,170 T160,240 L240,240 L240,0 Z"
      },
      {
        name: "Siliguri",
        lat: 26.7271,
        lng: 88.3953,
        minLat: 26.6600,
        maxLat: 26.7900,
        minLng: 88.3100,
        maxLng: 88.4700,
        suburbs: ["Pradhan Nagar", "Khalpara", "Matigara", "Hakimpara", "Sevoke Road", "Siliguri Town"],
        coastlinePath: "M40,50 C120,30 200,70 180,140 C160,210 90,220 50,180 Z"
      }
    ]
  };

  const SHOP_FRACTIONS = [
    { fx: 0.45, fy: 0.55 },
    { fx: 0.65, fy: 0.50 },
    { fx: 0.40, fy: 0.40 },
    { fx: 0.80, fy: 0.28 },
    { fx: 0.50, fy: 0.23 },
    { fx: 0.35, fy: 0.82 }
  ];

  const cityConfigs = CITY_CONFIGS[selectedState] || [];
  const activeCityConfig = cityConfigs.find(c => c.name === selectedCity) || CITY_CONFIGS["Maharashtra"][0];

  // Coordinates for Local First (Central Lat/Lng)
  const [coords, setCoords] = useState<Coords>({ lat: 19.0760, lng: 72.8777 }); // Mumbai Bandra
  const [locating, setLocating] = useState(false);
  const [locationName, setLocationName] = useState("Bandra West, Mumbai");
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [hoveredLoc, setHoveredLoc] = useState<string | null>(null);

  // Google Maps Platform Integration States
  const [mapApiKey, setMapApiKey] = useState<string>(() => {
    return localStorage.getItem('GOOGLE_MAPS_API_KEY') || 
           process.env.GOOGLE_MAPS_PLATFORM_KEY || 
           (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY || 
           '';
  });
  const [showRealMap, setShowRealMap] = useState<boolean>(() => {
    const saved = localStorage.getItem('GOOGLE_MAPS_API_KEY') || process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
    return Boolean(saved && saved !== 'YOUR_API_KEY');
  });
  const [addressSearchQuery, setAddressSearchQuery] = useState("");
  const [geocodingError, setGeocodingError] = useState<string | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [userEnteredKey, setUserEnteredKey] = useState("");
  const [focusedShopInfoWindow, setFocusedShopInfoWindow] = useState<string | null>(null);

  const demoLocations = [
    { name: "Bandra West, Maharashtra", lat: 19.0760, lng: 72.8777 },
    { name: "Andheri East, Residency Road", lat: 19.1136, lng: 72.8697 },
    { name: "Andheri West, Link Road", lat: 19.1200, lng: 72.8540 },
    { name: "Khar West, 14th Road", lat: 19.0650, lng: 72.8450 },
    { name: "Bandra East, Kalanagar", lat: 19.0820, lng: 72.8888 },
    { name: "Dadar Square, Central", lat: 19.0200, lng: 72.8400 }
  ];

  const shopsData = [
    { id: "s1", name: "Spinnys QuickMart", rating: 4.8, description: "Fresh farm produce & organic foods" },
    { id: "s2", name: "Metro Local Grocer", rating: 4.5, description: "Standard daily goods & groceries" },
    { id: "s3", name: "Vikas Organic Store", rating: 4.2, description: "Pesticide-free grains & millets" },
    { id: "s4", name: "Apex Supermarket", rating: 4.6, description: "Wholesale items & stock supplies" },
    { id: "s5", name: "City Center Grocery", rating: 4.4, description: "Frozen goods, dairy, & snacks" },
    { id: "s6", name: "Sai Super Bazaar", rating: 4.0, description: "Local spices, herbs, & dry fruits" }
  ].map((shop, idx) => {
    const fraction = SHOP_FRACTIONS[idx];
    const lat = activeCityConfig.minLat + fraction.fy * (activeCityConfig.maxLat - activeCityConfig.minLat);
    const lng = activeCityConfig.minLng + fraction.fx * (activeCityConfig.maxLng - activeCityConfig.minLng);
    const suburb = activeCityConfig.suburbs[idx] || "Local Hub";
    return {
      ...shop,
      coords: { lat, lng },
      neighborhood: suburb
    };
  });

  const getProximityDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth physical radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  };

  const [hoveredShopMapId, setHoveredShopMapId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Recipe Agent States
  const [recipeText, setRecipeText] = useState("");
  const [recipePeople, setRecipePeople] = useState(4);
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [recipeFeedback, setRecipeFeedback] = useState<any>(null);

  // Graph Neo4j Recommendation states
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [graphSimilar, setGraphSimilar] = useState<Product[]>([]);
  const [graphBoughtTogether, setGraphBoughtTogether] = useState<Product[]>([]);
  const [graphLoading, setGraphLoading] = useState(false);
  const [graphCypher, setGraphCypher] = useState("");

  // Payment states
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'details' | 'payment' | 'processing' | 'success'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'wallet'>('card');
  const [otpText, setOtpText] = useState("");
  const [lastOrderId, setLastOrderId] = useState("");

  // Initial load
  useEffect(() => {
    fetchInventory();
  }, [coords]);

  const fetchInventory = async () => {
    try {
      const res = await fetch(`/api/inventory?lat=${coords.lat}&lng=${coords.lng}`);
      const data = await res.json();
      setInventory(data);
    } catch (err) {
      console.error("Error fetching inventory", err);
    }
  };

  // Standard Smart Semantic Search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: searchQuery, 
          userLat: coords.lat, 
          userLng: coords.lng 
        })
      });
      const data = await res.json();
      setInventory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  // Recipe Auto-Filler Agent
  const handleRecipeAgent = async () => {
    if (!recipeText.trim()) return;
    setRecipeLoading(true);
    setRecipeFeedback(null);
    try {
      const res = await fetch('/api/recipe-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipe: recipeText,
          people: recipePeople,
          userLat: coords.lat,
          userLng: coords.lng
        })
      });
      const data = await res.json();
      setRecipeFeedback(data);
    } catch (err) {
      console.error(err);
    } finally {
      setRecipeLoading(false);
    }
  };

  const autoFillRecipeCart = () => {
    if (!recipeFeedback || !recipeFeedback.suggestedCart) return;
    
    // Clear old cart to avoid mixing unless wanted
    const newItems: CartItem[] = [];
    recipeFeedback.suggestedCart.forEach((item: any) => {
      newItems.push({
        product: item.product,
        shop: item.shop,
        quantity: 1
      });
    });
    setCart(newItems);
    setRecipeFeedback(null);
    setRecipeText("");
  };

  // Save Custom Google Maps API Key directly in UI
  const handleSaveApiKey = (key: string) => {
    const trimmedKey = key.trim();
    if (!trimmedKey) return;
    localStorage.setItem('GOOGLE_MAPS_API_KEY', trimmedKey);
    setMapApiKey(trimmedKey);
    setShowRealMap(true);
  };

  // Clear Custom Google Maps API Key
  const handleClearApiKey = () => {
    localStorage.removeItem('GOOGLE_MAPS_API_KEY');
    setMapApiKey("");
    setShowRealMap(false);
  };

  // Perform Google Geocoding Search
  const handleGeocodeAddress = () => {
    if (!addressSearchQuery.trim()) return;
    if (!(window as any).google || !(window as any).google.maps) {
      setGeocodingError("Google Maps services are not loaded yet. Make sure your API key is correct.");
      return;
    }
    setIsGeocoding(true);
    setGeocodingError(null);

    const geocoder = new (window as any).google.maps.Geocoder();
    geocoder.geocode({ address: addressSearchQuery }, (results: any, status: string) => {
      setIsGeocoding(false);
      if (status === 'OK' && results && results[0]) {
        const loc = results[0].geometry.location;
        const newLat = loc.lat();
        const newLng = loc.lng();
        setCoords({ lat: newLat, lng: newLng });
        
        let formattedAddr = results[0].formatted_address;
        setLocationName(`📍 ${formattedAddr} (${newLat.toFixed(4)}, ${newLng.toFixed(4)})`);

        // Guess closest State and City preset to synchronize lists
        let closestCity = "Mumbai";
        let closestState = "Maharashtra";
        let minDist = Infinity;

        Object.keys(CITY_CONFIGS).forEach(state => {
          CITY_CONFIGS[state].forEach(city => {
            const d = getProximityDistance(newLat, newLng, city.lat, city.lng);
            if (d < minDist) {
              minDist = d;
              closestCity = city.name;
              closestState = state;
            }
          });
        });

        setSelectedState(closestState);
        setSelectedCity(closestCity);
      } else {
        setGeocodingError(`Search failed: ${status}. Check spellings or try another term.`);
      }
    });
  };

  // Try Geolocation via free IP Geolocation API (Works reliably inside sandboxed iframes!)
  const tryIPGeolocation = async () => {
    try {
      const res = await fetch('https://ipapi.co/json/');
      const data = await res.json();
      if (data && data.latitude && data.longitude) {
        const uLat = data.latitude;
        const uLng = data.longitude;
        setCoords({ lat: uLat, lng: uLng });

        // Find closest City Preset to update UI selectors automatically
        let closestCity = "Mumbai";
        let closestState = "Maharashtra";
        let minDist = Infinity;

        Object.keys(CITY_CONFIGS).forEach(state => {
          CITY_CONFIGS[state].forEach(city => {
            const d = getProximityDistance(uLat, uLng, city.lat, city.lng);
            if (d < minDist) {
              minDist = d;
              closestCity = city.name;
              closestState = state;
            }
          });
        });

        setSelectedState(closestState);
        setSelectedCity(closestCity);
        setLocationName(`📍 Detected: ${data.city || closestCity}, ${data.region || closestState} (${uLat.toFixed(4)}, ${uLng.toFixed(4)})`);
      } else {
        runFallbackSimulation();
      }
    } catch (err) {
      console.warn("IP Geolocation fallback failed:", err);
      runFallbackSimulation();
    } finally {
      setLocating(false);
    }
  };

  // Locate User (Real GPS with coordinate resolution, or high-fidelity simulated fallback)
  const handleLocateUser = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const uLat = position.coords.latitude;
          const uLng = position.coords.longitude;
          setCoords({ lat: uLat, lng: uLng });
          
          let closestCity = "Mumbai";
          let closestState = "Maharashtra";
          let minDist = Infinity;

          Object.keys(CITY_CONFIGS).forEach(state => {
            CITY_CONFIGS[state].forEach(city => {
              const d = getProximityDistance(uLat, uLng, city.lat, city.lng);
              if (d < minDist) {
                minDist = d;
                closestCity = city.name;
                closestState = state;
              }
            });
          });

          setSelectedState(closestState);
          setSelectedCity(closestCity);
          setLocationName(`📍 My Live GPS Coordinates (${uLat.toFixed(4)}, ${uLng.toFixed(4)})`);
          setLocating(false);
        },
        async (error) => {
          console.warn("Browser GPS permission rejected or unavailable. Loading IP Geolocation fallback...", error);
          await tryIPGeolocation();
        },
        { timeout: 4000, enableHighAccuracy: true }
      );
    } else {
      tryIPGeolocation();
    }
  };

  const runFallbackSimulation = () => {
    // If absolutely both fail, fall back to current configured city center
    const activePreset = CITY_CONFIGS[selectedState].find(c => c.name === selectedCity) || CITY_CONFIGS["Maharashtra"][0];
    setCoords({ lat: activePreset.lat, lng: activePreset.lng });
    setLocationName(`📍 ${activePreset.name} (Simulated Core Hub)`);
    setLocating(false);
  };

  // Cart operations
  const addToCart = (invItem: InventoryItem) => {
    const existing = cart.find(
      item => item.product.id === invItem.id && item.shop.id === invItem.shopId
    );

    if (existing) {
      setCart(cart.map(item => 
        (item.product.id === invItem.id && item.shop.id === invItem.shopId)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      const shopObj: Shop = {
        id: invItem.shopId,
        name: invItem.shopName,
        rating: 4.5, // Default/Placeholder
        coords: { lat: coords.lat + 0.01, lng: coords.lng + 0.01 }, // Approximate
        neighborhood: ""
      };
      setCart([...cart, { product: invItem, shop: shopObj, quantity: 1 }]);
    }
  };

  const removeFromCart = (pId: string, sId: string) => {
    setCart(cart.filter(item => !(item.product.id === pId && item.shop.id === sId)));
  };

  // Graph database Cypher recommendation queries
  const viewGraphGraph = async (product: Product) => {
    setSelectedProduct(product);
    setGraphLoading(true);
    setGraphCypher(`MATCH (p:Product {id: "${product.id}"})-[:SIMILAR_TO]->(similar:Product) RETURN similar; \nMATCH (p:Product {id: "${product.id}"})-[:BOUGHT_WITH]->(co_bought:Product) RETURN co_bought;`);
    
    try {
      // Get SIMILAR_TO
      const resSim = await fetch('/api/graph-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `MATCH (p {id: $productId})-[:SIMILAR_TO]->(similar) RETURN similar`,
          params: { productId: product.id }
        })
      });
      const dataSim = await resSim.json();
      setGraphSimilar(dataSim.results || []);

      // Get BOUGHT_WITH
      const resCo = await fetch('/api/graph-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `MATCH (p {id: $productId})-[:BOUGHT_WITH]->(co_bought) RETURN co_bought`,
          params: { productId: product.id }
        })
      });
      const dataCo = await resCo.json();
      setGraphBoughtTogether(dataCo.results || []);

    } catch (err) {
      console.error(err);
    } finally {
      setGraphLoading(false);
    }
  };

  // Smart Cart Splitting Algorithm (Stage 3)
  // Split orders by shop automatically, calculate distance-based logistics, shipping fee & separate ETAs
  const buildSplitGroups = (): OrderGroup[] => {
    const groups: Record<string, CartItem[]> = {};
    cart.forEach(item => {
      if (!groups[item.shop.id]) {
        groups[item.shop.id] = [];
      }
      groups[item.shop.id].push(item);
    });

    return Object.entries(groups).map(([shopId, items]) => {
      // Find distance by cross-examining actual items
      const shopName = items[0].shop.name;
      const firstInvMatch = inventory.find(i => i.id === items[0].product.id && i.shopId === shopId);
      const distance = firstInvMatch ? firstInvMatch.distance : 1.5;

      // Logistic formulas: base fee + distance markup
      const deliveryCharge = Math.max(15, Math.round(distance * 12));
      const eta = Math.round(10 + distance * 15); // e.g. 10 mins baseline + 15 mins per km

      return {
        shop: { id: shopId, name: shopName, rating: 4.5, coords: { lat: 0, lng: 0 }, neighborhood: "" },
        items,
        deliveryCharge,
        eta
      };
    });
  };

  const splitGroups = buildSplitGroups();
  const subTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const totalShipping = splitGroups.reduce((sum, g) => sum + g.deliveryCharge, 0);
  const orderTotal = subTotal + totalShipping;

  // Process checkout
  const handleProceedCheckout = () => {
    setShowCheckout(true);
    setCheckoutStep('details');
  };

  const submitDummyOrder = async () => {
    setCheckoutStep('processing');
    
    // Simulate secure transaction network hops
    setTimeout(async () => {
      try {
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cart: cart,
            userLocation: coords,
            buyerName: buyerName
          })
        });
        const d = await res.json();
        setLastOrderId(d.orderId);
        setCheckoutStep('success');
        setCart([]); // Clear cart
      } catch (err) {
        console.error(err);
        setCheckoutStep('details');
      }
    }, 2500);
  };

  return (
    <div className="space-y-6">
      {/* HEADER WIDGET */}
      <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-30">
        <div>
          <span className="text-indigo-400 text-xs font-bold tracking-wider uppercase">Buyer Portal</span>
          <h2 className="text-2xl font-bold font-display text-white tracking-tight mt-0.5">Welcome, {buyerName}</h2>
          <p className="text-gray-400 text-xs mt-1">Connecting you to nearby retail inventories in real-time</p>
        </div>

        {/* Real-time active delivery dispatch indicator */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl max-w-sm">
          <div className="relative flex items-center justify-center">
            <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <MapPin className="relative w-4.5 h-4.5 text-emerald-400 shrink-0" />
          </div>
          <div className="text-left select-none">
            <p className="text-[9px] text-[#818cf8] font-mono font-bold leading-none uppercase tracking-wider">Estimated Dispatch Hub</p>
            <p className="text-xs text-white font-bold leading-none mt-1.5 truncate max-w-[190px]">{locationName.split('(')[0]}</p>
          </div>
        </div>
      </div>

      {/* MAP & NEARBY SELLER INDEXING CONTROL DESK */}
      <div className="bg-[#111111]/90 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl backdrop-blur-md relative overflow-hidden">
        {/* Decorative Grid Backdrop */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:25px_25px] opacity-40 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col xl:flex-row gap-6">
          
          {/* LEFT PANEL: INTERACTIVE TARGETING MAP CAMPAIGN */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/11 pb-4 mb-4">
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-base tracking-tight font-display text-white">Choose Delivery Location</h3>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Select your State below, then click anywhere on the dynamic vector map to set your exact delivery pin!
                  </p>
                </div>

                {/* GEOLOCATION ACTION TRIGGER */}
                <button
                  onClick={handleLocateUser}
                  disabled={locating}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/5 disabled:text-gray-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0 self-start sm:self-center"
                >
                  <Locate className={`w-3.5 h-3.5 ${locating ? 'animate-spin text-white' : ''}`} />
                  {locating ? 'Detecting GPS...' : 'Use My Current Location'}
                </button>
              </div>

              {/* STATE & CITY SELECTION FORM */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 text-left">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold font-display text-slate-200">First: Select State & City</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* State Selector */}
                  <div>
                    <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block mb-1.5">Select State</label>
                    <select
                      value={selectedState}
                      onChange={(e) => {
                        const newState = e.target.value;
                        setSelectedState(newState);
                        const defaultCityForState = CITY_CONFIGS[newState][0].name;
                        setSelectedCity(defaultCityForState);
                        
                        const defaultCityConfig = CITY_CONFIGS[newState][0];
                        const newCoords = { lat: defaultCityConfig.lat, lng: defaultCityConfig.lng };
                        setCoords(newCoords);
                        setLocationName(`${defaultCityForState}, ${newState}`);
                      }}
                      className="w-full bg-[#16171f] border border-white/11 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer animate-[pulse_1.5s_ease-in-out_1]"
                    >
                      {Object.keys(CITY_CONFIGS).map((stateName) => (
                        <option key={stateName} value={stateName}>{stateName}</option>
                      ))}
                    </select>
                  </div>

                  {/* City Selector */}
                  <div>
                    <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block mb-1.5">Select City</label>
                    <select
                      value={selectedCity}
                      onChange={(e) => {
                        const newCityName = e.target.value;
                        setSelectedCity(newCityName);
                        
                        const selectedCityConfig = CITY_CONFIGS[selectedState].find(c => c.name === newCityName) || CITY_CONFIGS[selectedState][0];
                        const newCoords = { lat: selectedCityConfig.lat, lng: selectedCityConfig.lng };
                        setCoords(newCoords);
                        setLocationName(`${newCityName}, ${selectedState}`);
                      }}
                      className="w-full bg-[#16171f] border border-white/11 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      {cityConfigs.map((city) => (
                        <option key={city.name} value={city.name}>{city.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 mt-2 font-light font-sans">
                  Configuring State and City teleports the radar map and groups closest storefronts.
                </p>
              </div>

              {/* LIVE COORDINATE STATUS BAR */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-left font-mono">
                  <span className="text-[9px] text-gray-400 block uppercase font-bold">Delivery Address Area</span>
                  <span className="text-[11px] text-indigo-300 font-semibold line-clamp-1 mt-0.5" title={locationName}>
                    {locationName.startsWith("📍") ? locationName.replace("📍", "").trim().split('(')[0] : locationName.split(',')[0]}
                  </span>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-left font-mono">
                  <span className="text-[9px] text-gray-400 block uppercase font-bold">Device Latitude</span>
                  <span className="text-[11px] text-emerald-400 font-bold mt-0.5 block">{coords.lat.toFixed(6)} N</span>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-left font-mono col-span-2 md:col-span-1">
                  <span className="text-[9px] text-gray-400 block uppercase font-bold">Device Longitude</span>
                  <span className="text-[11px] text-emerald-400 font-bold mt-0.5 block">{coords.lng.toFixed(6)} E</span>
                </div>
              </div>

              {/* ADDRESS SEARCH BAR - ONLY SHOWS IF REAL MAP IS ENABLED */}
              {showRealMap && mapApiKey && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold font-display text-slate-200">Search Delivery Address</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1 min-w-0">
                      <input 
                        type="text"
                        placeholder="Search colony, sector, landmark, or street..."
                        value={addressSearchQuery}
                        onChange={(e) => setAddressSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleGeocodeAddress();
                        }}
                        className="w-full bg-[#16171f] border border-white/11 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                      />
                      <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400 font-bold" />
                    </div>
                    <button
                      onClick={handleGeocodeAddress}
                      disabled={isGeocoding}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {isGeocoding ? (
                        <RefreshCw className="w-3 h-3 animate-spin text-white" />
                      ) : (
                        <Search className="w-3 h-3 text-white" />
                      )}
                      Find
                    </button>
                  </div>
                  {geocodingError && (
                    <p className="text-[10px] text-red-400 mt-1.5 flex items-center gap-1 font-mono">
                      <AlertCircle className="w-3 h-3" />
                      {geocodingError}
                    </p>
                  )}
                </div>
              )}

              {/* INTERACTIVE MAP VIEWPORT */}
              <div className="relative w-full aspect-square max-w-[420px] mx-auto bg-[#04060b] border border-white/10 rounded-3xl overflow-hidden flex items-center justify-center shadow-2xl group transition-all duration-300">
                {showRealMap && mapApiKey ? (
                  <APIProvider apiKey={mapApiKey} version="weekly">
                    <GoogleMapsWidget
                      style={{ width: '100%', height: '100%' }}
                      center={coords}
                      zoom={selectedCity === "Mumbai" ? 13 : 12}
                      mapId="DEMO_MAP_ID"
                      gestureHandling={'greedy'}
                      disableDefaultUI={false}
                      onClick={(ev) => {
                        if (ev.detail && ev.detail.latLng) {
                          const lat = ev.detail.latLng.lat;
                          const lng = ev.detail.latLng.lng;
                          setCoords({ lat, lng });
                          setLocationName(`📍 Google Map Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
                        }
                      }}
                      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    >
                      {/* Your custom interactive delivery marker pin */}
                      <AdvancedMarker
                        position={coords}
                        draggable={true}
                        onDragEnd={(ev) => {
                          if (ev.latLng) {
                            const lat = ev.latLng.lat();
                            const lng = ev.latLng.lng();
                            setCoords({ lat, lng });
                            setLocationName(`📍 Draggable Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
                          }
                        }}
                      >
                        <Pin background="#10b981" glyphColor="#ffffff" borderColor="#ffffff" scale={1.2} />
                      </AdvancedMarker>

                      {/* Store marker pins on Google Map */}
                      {shopsData.map((shop) => {
                        const isSelected = focusedShopInfoWindow === shop.id;
                        return (
                          <React.Fragment key={shop.id}>
                            <AdvancedMarker
                              position={shop.coords}
                              onClick={() => setFocusedShopInfoWindow(isSelected ? null : shop.id)}
                            >
                              <Pin background="#2563eb" glyphColor="#ffffff" borderColor="#ffffff" scale={0.9} />
                            </AdvancedMarker>
                            
                            {isSelected && (
                              <InfoWindow
                                position={shop.coords}
                                onCloseClick={() => setFocusedShopInfoWindow(null)}
                              >
                                <div className="text-slate-900 p-1.5 max-w-[170px] text-left">
                                  <p className="font-bold text-xs">{shop.name}</p>
                                  <p className="text-[10px] text-gray-500 mt-0.5 leading-tight">{shop.description}</p>
                                  <p className="text-[9px] text-emerald-600 font-bold font-mono mt-1">
                                    ⭐ {shop.rating} Rating • {inventory.filter(item => item.shopId === shop.id).length} items
                                  </p>
                                </div>
                              </InfoWindow>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </GoogleMapsWidget>
                  </APIProvider>
                ) : (
                  <>
                    {/* Visual grid backing */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.04)_1px,transparent_1px)] bg-[size:16px_16px] opacity-80" />
                    
                    {/* Crosshairs scope lines */}
                    <div className="absolute inset-x-0 top-1/2 h-px bg-indigo-500/10 pointer-events-none" />
                    <div className="absolute inset-y-0 left-1/2 w-px bg-indigo-500/10 pointer-events-none" />
                    
                    <svg
                      className="w-full h-full p-4 relative z-10 select-none cursor-crosshair"
                      viewBox="0 0 240 240"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const clickX = e.clientX - rect.left;
                        const clickY = e.clientY - rect.top;
                        
                        const sx = (clickX / rect.width) * 240;
                        const sy = (clickY / rect.height) * 240;
                        
                        const minLat = activeCityConfig.minLat;
                        const maxLat = activeCityConfig.maxLat;
                        const minLng = activeCityConfig.minLng;
                        const maxLng = activeCityConfig.maxLng;

                        const calcLng = minLng + (sx / 240) * (maxLng - minLng);
                        const calcLat = maxLat - (sy / 240) * (maxLat - minLat);

                        setCoords({ lat: calcLat, lng: calcLng });

                        let nearest = shopsData[0];
                        let closestDist = Infinity;
                        shopsData.forEach(shop => {
                          const distance = getProximityDistance(calcLat, calcLng, shop.coords.lat, shop.coords.lng);
                          if (distance < closestDist) {
                            closestDist = distance;
                            nearest = shop;
                          }
                        });

                        setLocationName(`📍 Pin in ${nearest.neighborhood}, ${selectedCity} (${calcLat.toFixed(4)}, ${calcLng.toFixed(4)})`);
                      }}
                    >
                      {/* Outer Sea backing representing Deep Bay waters */}
                      <rect width="240" height="240" fill="#04060c" />

                      {/* Stylized Coastline landmass fill representing the city Peninsula */}
                      <path 
                        d={activeCityConfig.coastlinePath} 
                        fill="#0e1328" 
                        stroke="#2b3b6b" 
                        strokeWidth="1.5"
                      />

                      {/* Highlight Major Highways for visual reality and grounding */}
                      {selectedCity === "Mumbai" ? (
                        <>
                          {/* Western Express Highway (Glow line) */}
                          <path 
                            d="M130,25 L115,70 L95,115 L80,165 L65,220" 
                            fill="none" 
                            stroke="#4338ca" 
                            strokeWidth="2.5" 
                            strokeOpacity="0.4" 
                          />
                          <path 
                            d="M130,25 L115,70 L95,115 L80,165 L65,220" 
                            fill="none" 
                            stroke="#818cf8" 
                            strokeWidth="1" 
                            strokeOpacity="0.8" 
                            strokeDasharray="4,2"
                          />
                          {/* West Coast Highway Link / Marine Dr Connection */}
                          <path 
                            d="M80,20 L60,80 L55,130 L45,180" 
                            fill="none" 
                            stroke="#047857" 
                            strokeWidth="1" 
                            strokeOpacity="0.3" 
                            strokeDasharray="2,2" 
                          />
                        </>
                      ) : (
                        <>
                          {/* Render generic stylized logistics grids for other cities */}
                          <path 
                            d="M30,120 L210,120 M120,30 L120,210" 
                            fill="none" 
                            stroke="#4338ca" 
                            strokeWidth="1.5" 
                            strokeOpacity="0.2" 
                          />
                          <circle cx="120" cy="120" r="60" fill="none" stroke="#818cf8" strokeWidth="1" strokeOpacity="0.15" strokeDasharray="4,4" />
                          <circle cx="120" cy="120" r="100" fill="none" stroke="#047857" strokeWidth="1" strokeOpacity="0.1" strokeDasharray="2,2" />
                        </>
                      )}

                      {/* Geographic Reference Labels on physical layout */}
                      {activeCityConfig.suburbs.map((suburb, idx) => {
                        const frac = SHOP_FRACTIONS[idx];
                        const pt = { x: frac.fx * 240, y: frac.fy * 240 };
                        return (
                          <text 
                            key={idx}
                            x={pt.x} 
                            y={pt.y + 13} 
                            fill="#475569" 
                            fontSize="5.5" 
                            fontWeight="black" 
                            fontFamily="monospace" 
                            letterSpacing="0.05em"
                            textAnchor="middle"
                            className="opacity-60 pointer-events-none uppercase"
                          >
                            {suburb}
                          </text>
                        );
                      })}

                      {/* Standard high tech sweep locator guidelines */}
                      <line x1="80" y1="0" x2="80" y2="240" stroke="#161b2e" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="160" y1="0" x2="160" y2="240" stroke="#161b2e" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="0" y1="120" x2="240" y2="120" stroke="#161b2e" strokeWidth="0.5" strokeDasharray="3,3" />

                      {/* Render store coordinates on map */}
                      {shopsData.map((shop, idx) => {
                        const frac = SHOP_FRACTIONS[idx];
                        const pt = { x: frac.fx * 240, y: frac.fy * 240 };
                        const isHovered = hoveredShopMapId === shop.id;

                        return (
                          <g
                            key={shop.id}
                            onMouseEnter={() => setHoveredShopMapId(shop.id)}
                            onMouseLeave={() => setHoveredShopMapId(null)}
                            className="cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation(); // prevent background click trigger
                              setCoords(shop.coords);
                              setLocationName(`📍 Pin in ${shop.neighborhood}, ${selectedCity}`);
                            }}
                          >
                            {/* Coverage radius circles */}
                            <circle 
                              cx={pt.x} 
                              cy={pt.y} 
                              r="25" 
                              fill="none" 
                              stroke={isHovered ? "rgba(99,102,241,0.35)" : "rgba(99,102,241,0.08)"} 
                              strokeWidth="1" 
                              className="transition-all duration-300"
                            />
                            
                            {/* Hover Ring Pulsar */}
                            {isHovered && (
                              <circle 
                                cx={pt.x} 
                                cy={pt.y} 
                                r="12" 
                                fill="none" 
                                stroke="#818cf8" 
                                strokeWidth="1" 
                                className="animate-ping" 
                                style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                              />
                            )}

                            <circle 
                              cx={pt.x} 
                              cy={pt.y} 
                              r={isHovered ? "6" : "5"} 
                              fill={isHovered ? "#3b82f6" : "#2563eb"} 
                              stroke="#ffffff" 
                              strokeWidth="1.2"
                            />

                            {/* Store text label overlay */}
                            <g style={{ pointerEvents: 'none' }}>
                              <rect
                                x={pt.x - 42}
                                y={pt.y - 23}
                                width="84"
                                height="15"
                                rx="4"
                                fill="#0d0e12"
                                stroke={isHovered ? "#3b82f6" : "#1e293b"}
                                strokeWidth="1"
                                className="opacity-95"
                              />
                              <text 
                                x={pt.x} 
                                y={pt.y - 15} 
                                textAnchor="middle" 
                                fill={isHovered ? "#ffffff" : "#e2e8f0"} 
                                fontSize="5.5" 
                                fontFamily="monospace"
                                fontWeight="bold"
                              >
                                {shop.name}
                              </text>
                              <text 
                                x={pt.x} 
                                y={pt.y - 10} 
                                textAnchor="middle" 
                                fill="#10b981" 
                                fontSize="4.8" 
                                fontFamily="monospace"
                              >
                                ● {inventory.filter(item => item.shopId === shop.id).length} items matching
                              </text>
                            </g>
                          </g>
                        );
                      })}

                      {/* ACTIVE CUSTOM DELIVERY ADDRESS PIN! */}
                      {(() => {
                        // Helper to get visually projected position
                        const minLat = activeCityConfig.minLat;
                        const maxLat = activeCityConfig.maxLat;
                        const minLng = activeCityConfig.minLng;
                        const maxLng = activeCityConfig.maxLng;

                        const valX = ((coords.lng - minLng) / (maxLng - minLng)) * 240;
                        const valY = ((maxLat - coords.lat) / (maxLat - minLat)) * 240;

                        const safeX = Math.max(10, Math.min(230, valX));
                        const safeY = Math.max(10, Math.min(230, valY));

                        return (
                          <g className="pointer-events-none">
                            {/* Dynamic radar expand ripple */}
                            <circle 
                              cx={safeX} 
                              cy={safeY} 
                              r="15" 
                              fill="rgba(16,185,129,0.2)" 
                              stroke="#10b981" 
                              strokeWidth="1.2" 
                              className="animate-ping" 
                              style={{ transformOrigin: `${safeX}px ${safeY}px` }}
                            />
                            
                            {/* Red pin point drop */}
                            <path 
                              d={`M ${safeX} ${safeY} C ${safeX - 4} ${safeY - 8} ${safeX - 4} ${safeY - 14} ${safeX} ${safeY - 14} C ${safeX + 4} ${safeY - 14} ${safeX + 4} ${safeY - 8} ${safeX} ${safeY} Z`}
                              fill="#10b981" 
                              stroke="#ffffff" 
                              strokeWidth="1.2"
                            />
                            <circle cx={safeX} cy={safeY - 10} r="2.2" fill="#ffffff" />
                            
                            <rect
                              x={safeX - 38}
                              y={safeY + 6}
                              width="76"
                              height="12"
                              rx="3"
                              fill="#064e3b"
                              stroke="#10b981"
                              strokeWidth="0.8"
                            />
                            <text
                              x={safeX}
                              y={safeY + 14}
                              textAnchor="middle"
                              fill="#34d399"
                              fontSize="6"
                              fontFamily="monospace"
                              fontWeight="bold"
                            >
                              YOUR PIN
                            </text>
                          </g>
                        );
                      })()}
                    </svg>

                    {/* Map corner labels decoration */}
                    <div className="absolute top-3 left-3 z-10 bg-black/75 border border-white/10 px-2.5 py-1 rounded-xl text-[9px] font-mono text-gray-300 backdrop-blur-md shadow-lg">
                      GPS Grid: Mercator WGS-84
                    </div>
                    <div className="absolute bottom-3 right-3 z-10 bg-black/75 border border-white/10 px-2.5 py-1 rounded-xl text-[9px] font-mono text-emerald-400 font-bold backdrop-blur-md shadow-lg flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      REAL-TIME DISPATCH ALIGNED
                    </div>
                  </>
                )}
              </div>

              {/* GOOGLE MAPS API KEY CONNECTION DESK */}
              {!showRealMap ? (
                <div className="bg-gradient-to-r from-indigo-950/40 to-slate-900/40 border border-indigo-500/20 rounded-2xl p-4 mt-4 text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold font-display text-slate-200">Connect Real-World Google Map</span>
                  </div>
                  <p className="text-[11px] text-gray-300 mb-3 leading-relaxed">
                    Supercharge this workspace! Paste your Google Maps API Key below to unlock live zoom, high-accuracy draggable mapping, and street address searches.
                  </p>
                  <div className="flex gap-2">
                    <input 
                      type="password"
                      placeholder="Paste GOOGLE_MAPS_PLATFORM_KEY..."
                      value={userEnteredKey}
                      onChange={(e) => setUserEnteredKey(e.target.value)}
                      className="flex-1 bg-[#16171f] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                    <button
                      onClick={() => {
                        if (userEnteredKey.trim()) {
                          handleSaveApiKey(userEnteredKey);
                          setUserEnteredKey("");
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-xl transition cursor-pointer shrink-0"
                    >
                      Connect
                    </button>
                  </div>
                  <p className="text-[9px] text-gray-400 mt-2 font-mono">
                    You can also create a secret named <code>GOOGLE_MAPS_PLATFORM_KEY</code> in **Settings** ⚙️ → **Secrets** to connect automatically!
                  </p>
                </div>
              ) : (
                <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-3 mt-4 text-left flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <p className="text-[10px] text-emerald-300 font-mono truncate">Google Maps Platform API Live</p>
                  </div>
                  <button 
                    onClick={handleClearApiKey}
                    className="text-[10px] text-gray-400 hover:text-red-400 transition uppercase font-mono font-bold"
                  >
                    Disconnect Key
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: DYNAMICALLY SORTED NEARBY SELLER DIRECTORY */}
          <div className="w-full xl:w-[380px] flex flex-col shrink-0">
            <div className="border-b border-white/11 pb-4 mb-4 text-left">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base tracking-tight font-display text-white">Nearby Sellers based on Pin</h3>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Updated in real-time as you select your location pin or GPS.
              </p>
            </div>

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {(() => {
                const calculatedSellers = shopsData.map(shop => {
                  const dist = getProximityDistance(coords.lat, coords.lng, shop.coords.lat, shop.coords.lng);
                  return { ...shop, distance: dist };
                }).sort((a, b) => a.distance - b.distance);

                return calculatedSellers.map((shop) => {
                  const isHovered = hoveredShopMapId === shop.id;
                  
                  // Color and opacity scale based on distance
                  let coverageColor = "border-emerald-500/20 bg-emerald-500/5 text-emerald-300";
                  if (shop.distance > 8) {
                    coverageColor = "border-amber-500/20 bg-amber-500/5 text-amber-300";
                  }
                  if (shop.distance > 15) {
                    coverageColor = "border-rose-500/10 bg-rose-500/2.5 text-rose-300 opacity-60";
                  }

                  return (
                    <div
                      key={shop.id}
                      onMouseEnter={() => setHoveredShopMapId(shop.id)}
                      onMouseLeave={() => setHoveredShopMapId(null)}
                      onClick={() => {
                        setCoords(shop.coords);
                        setLocationName(`${shop.neighborhood}, Mumbai`);
                      }}
                      className={`border text-left p-3.5 rounded-2xl transition cursor-pointer flex justify-between gap-3 ${
                        isHovered
                          ? 'border-indigo-500 bg-indigo-500/5 shadow-lg' 
                          : 'border-white/5 bg-white/2 hover:border-white/10 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex-1 truncate">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs text-white truncate">{shop.name}</h4>
                          <span className="text-[10px] text-amber-400 font-bold shrink-0 flex items-center gap-0.5">
                            ★ {shop.rating}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 truncate mt-1">{shop.description}</p>
                        <span className="text-[9px] text-gray-500 font-mono mt-1 block">
                          Neighborhood: {shop.neighborhood} • {shop.coords.lat.toFixed(3)}, {shop.coords.lng.toFixed(3)}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className={`text-[9px] font-bold font-mono px-2 py-1 rounded-lg border ${coverageColor}`}>
                          {shop.distance} KM
                        </span>
                        <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest leading-none mt-1">
                          {shop.distance <= 5 ? "⚡ Instant" : shop.distance <= 12 ? "🛵 Normal" : "📦 Out-Of-Zone"}
                        </span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Quick Helper Banner */}
            <div className="mt-4 bg-[#1a1c24] border border-indigo-500/10 p-3 rounded-2xl text-left">
              <p className="text-[10px] text-indigo-300 leading-relaxed font-light">
                ⚡ Proximity dispatch triggers <strong>split-order logic</strong> automatically. Products are packaged separately from the nearest matching warehouse to your targeted delivery spot.
              </p>
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core items area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* THE AUTOMATOR - RECIPE AGENT */}
          <div className="bg-radial from-slate-900/98 to-slate-950 border border-white/10 rounded-3xl p-6 shadow-2xl text-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 scale-150 opacity-[0.03] text-indigo-400 pointer-events-none">
              <Sparkles className="w-32 h-32" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-base tracking-tight font-display text-white">AI Cooking & Recipe Agent</h3>
              <span className="bg-indigo-400/10 text-indigo-300 border border-indigo-500/20 text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-widest font-bold">The Automator</span>
            </div>
            
            <p className="text-xs text-slate-300 mb-4 max-w-xl font-light">
              Type what dinner or dish you want to make and how many guests. Smarter BlinkIt automatically scalable parses the ingredients and populates your cart from closest stores in one click!
            </p>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={recipeText}
                  onChange={(e) => setRecipeText(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white placeholder-white/30 text-xs rounded-xl px-3.5 py-3.5 focus:outline-none focus:ring-1 focus:ring-indigo-400 transition"
                  placeholder="E.g. 'Make Homemade Veggie Pizza for 4' or 'Spaghetti marinara dinner for 2'"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-1 flex items-center gap-2 h-full shrink-0">
                  <span className="text-[10px] uppercase font-mono text-gray-500">Guests:</span>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={recipePeople}
                    onChange={(e) => setRecipePeople(parseInt(e.target.value) || 2)}
                    className="w-8 text-center bg-transparent text-xs text-indigo-400 font-bold focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleRecipeAgent}
                  disabled={recipeLoading || !recipeText.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/5 disabled:text-gray-600 font-semibold px-5 text-white shadow-md rounded-xl text-xs flex items-center gap-2 shrink-0 h-full transition duration-150 py-3 md:py-0"
                >
                  {recipeLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white/50" />
                      Chef Agent compiling...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      Auto-Fill Cart
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Recipe result feedback */}
            <AnimatePresence>
              {recipeFeedback && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-4 bg-[#181818] border border-white/10 rounded-2xl p-4 overflow-hidden"
                >
                  <div className="flex justify-between items-start mb-2 border-b border-white/5 pb-2">
                    <div>
                      <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-display">Matched Ingredient Inventory Auto-Mapped:</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Ready to scale products in 1-Click</p>
                    </div>
                    <button onClick={() => setRecipeFeedback(null)} className="text-gray-400 hover:text-white p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2 mb-4">
                    {recipeFeedback.suggestedCart?.map((sc: any, id: number) => (
                      <div key={id} className="flex items-center justify-between font-mono text-[10px] text-gray-300">
                        <div className="flex items-center gap-2">
                          <Check className="w-3 h-3 text-indigo-400" />
                          <span>{sc.product.name} ({sc.product.unit})</span>
                        </div>
                        <div className="text-gray-400 text-[9px] flex gap-2">
                          <span>Qty: {sc.qtyNeeded}</span>
                          <span className="text-indigo-400 font-semibold">@{sc.shop.name} ({sc.distance} km)</span>
                          <span className="font-bold text-white">₹{sc.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={autoFillRecipeCart}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 transition text-white shadow-lg font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 font-display"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Fill Shopping Cart Now (All-in-One Click)
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* INTENT SEARCH BOARD */}
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
            <form onSubmit={handleSearch} className="flex gap-2 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border border-white/10 bg-white/5 text-xs rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-transparent transition"
                  placeholder="What is your intent? (E.g. 'I am sick with cold' or 'craving chips and Italian sauce')"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-5 rounded-xl font-bold transition shadow-md cursor-pointer"
              >
                {searching ? "Searching..." : "Smart Match"}
              </button>
            </form>

            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-1.5 font-display">
                <ShoppingBag className="w-4 h-4 text-indigo-400" />
                Nearby Available Inventories sorted by Proximity
              </h3>
              <p className="text-[10px] font-mono text-gray-500">Total matched: {inventory.length}</p>
            </div>

            {/* PRODUCT BENTO CONTAINER */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inventory.map((invItem) => (
                <div 
                  key={`${invItem.id}-${invItem.shopId}`} 
                  className={`bg-white/5 border rounded-2xl p-4 flex flex-col justify-between transition hover:-translate-y-1 hover:border-indigo-500/30 hover:shadow-2xl relative ${
                    invItem.stock === 0 ? 'border-white/5 opacity-40' : 'border-white/5'
                  }`}
                >
                  {invItem.stock === 0 && (
                    <div className="absolute top-2 left-2 bg-black/90 border border-white/10 text-[8px] text-white font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded-md z-10 flex items-center gap-1">
                      <AlertCircle className="w-2.5 h-2.5 text-rose-400" /> Out of stock
                    </div>
                  )}

                  <div className="flex gap-3">
                    <img 
                      src={invItem.image} 
                      alt={invItem.name} 
                      className="w-16 h-16 object-cover rounded-xl shrink-0 bg-black/40 border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-left w-full">
                      <span className="text-[8px] uppercase font-mono font-bold tracking-widest text-[#888888]">{invItem.category}</span>
                      <h4 className="font-semibold text-white text-xs mt-0.5 tracking-tight line-clamp-1 font-display">{invItem.name}</h4>
                      <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{invItem.description}</p>
                      
                      <div className="flex items-center gap-2 mt-2">
                        <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">₹{invItem.price}</span>
                        <span className="text-[9px] text-[#888888]">{invItem.unit}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-white/5 mt-3 pt-2.5 flex items-center justify-between">
                    <div className="text-left font-mono">
                      <p className="text-[9px] text-indigo-400 font-bold">{invItem.shopName}</p>
                      <p className="text-[8px] text-gray-500 mt-0.5">📍 {invItem.distance} km away • {invItem.stock} items</p>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => viewGraphGraph(invItem)}
                        className="p-1.5 bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 rounded-lg transition"
                        title="View Graph Similarity (Neo4j)"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => addToCart(invItem)}
                        disabled={invItem.stock === 0}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/5 disabled:text-gray-600 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] transition shadow-md"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CART & CHECKOUT SLATE */}
        <div className="space-y-6">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-md h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-2 font-display">
                  <ShoppingCart className="w-4 h-4 text-indigo-400" />
                  Your Active Cart
                </h3>
                <span className="bg-white/5 border border-white/10 text-gray-300 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {cart.length} items
                </span>
              </div>

              {cart.length === 0 ? (
                <div className="py-12 text-center text-gray-500 flex flex-col items-center">
                  <ShoppingCart className="w-12 h-12 text-white/5 mb-3 stroke-[1.5]" />
                  <p className="text-xs">Your cart is empty.</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">Use recipes or smart search above to auto-fill!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                  {cart.map((item, idx) => (
                    <div key={`${item.product.id}-${item.shop.id}`} className="flex items-start justify-between gap-3 text-xs border-b border-white/5 pb-3">
                      <div className="text-left">
                        <p className="font-semibold text-white line-clamp-1">{item.product.name}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          Shop: <span className="text-indigo-400 font-mono font-bold">{item.shop.name}</span>
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Qty: {item.quantity} x ₹{item.product.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white font-mono">₹{item.product.price * item.quantity}</span>
                        <button 
                          onClick={() => removeFromCart(item.product.id, item.shop.id)}
                          className="text-rose-400 hover:text-rose-300 p-1 rounded-md hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-white/5 pt-4 mt-4 space-y-4">
                
                {/* ORCHESTRATOR - CART SPLITTING DISPLAY */}
                <div className="bg-[#181818] border border-white/10 rounded-2xl p-4 text-left">
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <Truck className="w-4 h-4 text-indigo-400" />
                    <h4 className="font-bold text-white text-xs font-display">Smart Logistic Route Splits</h4>
                  </div>
                  
                  <div className="space-y-2">
                    {splitGroups.map((g, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[10px] font-mono border-b border-white/5 pb-1.5 last:border-0 last:pb-0">
                        <div className="text-gray-400">
                          <p className="font-bold text-indigo-300 truncate max-w-[150px]">{g.shop.name}</p>
                          <p className="text-[8px] text-gray-500">⚡ Split Route: ETA {g.eta} mins</p>
                        </div>
                        <span className="font-bold text-gray-300">₹{g.deliveryCharge} ship</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{subTotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Split Shipping</span>
                    <span className="font-mono">₹{totalShipping}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-sm pt-1 border-t border-dashed border-white/10">
                    <span>Total Amount</span>
                    <span className="font-mono text-emerald-400">₹{orderTotal}</span>
                  </div>
                </div>

                <button
                  onClick={handleProceedCheckout}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition active:scale-98 cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.4)]"
                >
                  Checkout Simulated Order
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* GRAPH NEO4J RECOMMENDATION MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-[#111111] border border-white/10 rounded-3xl max-w-2xl w-full p-6 text-[#e0e0e0] shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-white/5 border border-white/10 text-gray-400 hover:text-white p-2 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
                <Brain className="w-5 h-5 text-indigo-400 animate-pulse" />
                <div>
                  <h3 className="font-bold text-lg font-display text-white">Neo4j Graph Relationship Model</h3>
                  <p className="text-xs text-gray-400">Analyzing products as nodes and mapping connections with Cypher</p>
                </div>
              </div>

              {/* Neo4j Cypher Output */}
              <div className="bg-black/90 border border-white/10 rounded-xl p-3.5 mb-4 font-mono text-[10px] text-gray-300">
                <p className="text-indigo-400 font-bold uppercase tracking-wider mb-1 text-[9px]">BASIC CYPHER QUERIES RUNNING:</p>
                <span className="text-emerald-400 font-medium">MATCH</span> (p:Product &#123;id: &quot;{selectedProduct.id}&quot;&#125;)-[:SIMILAR_TO]-&gt;(similar)<br />
                <span className="text-emerald-400 font-medium">RETURN</span> similar;<br />
                <span className="text-indigo-400 font-bold uppercase tracking-wider mt-2 mb-1 block text-[9px]">CO-BUY CYPHER QUERY RUNNING:</span>
                <span className="text-emerald-400 font-medium">MATCH</span> (p:Product &#123;id: &quot;{selectedProduct.id}&quot;&#125;)-[:BOUGHT_WITH]-&gt;(co)<br />
                <span className="text-emerald-400 font-medium">RETURN</span> co;
              </div>

              {/* GRAPH ILLUSTRATION */}
              <div className="bg-black/45 rounded-2xl p-4 mb-5 border border-white/5 relative flex items-center justify-center overflow-hidden aspect-[16/9]">
                <div className="absolute top-2 left-2 flex gap-3 text-[9px] font-mono z-10">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-500 rounded-full inline-block" /> Selected Product</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block" /> SIMILAR_TO</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-violet-500 rounded-full inline-block" /> BOUGHT_WITH</span>
                </div>

                <svg className="w-full h-full min-h-[160px] relative z-0" viewBox="0 0 600 300">
                  {/* Central connections */}
                  {/* SIMILAR_TO lines */}
                  {graphSimilar.map((item, idx) => {
                    const angle = (idx / Math.max(1, graphSimilar.length)) * Math.PI;
                    const x = 300 - Math.cos(angle) * 110;
                    const y = 140 - Math.sin(angle) * 75;
                    return (
                      <g key={idx}>
                        <line x1="300" y1="140" x2={x} y2={y} stroke="#10b981" strokeWidth="2" strokeDasharray="3,3" />
                        <circle cx={x} cy={y} r="6" fill="#10b981" />
                      </g>
                    );
                  })}
                  
                  {/* BOUGHT_WITH lines */}
                  {graphBoughtTogether.map((item, idx) => {
                    const angle = (idx / Math.max(1, graphBoughtTogether.length)) * Math.PI + Math.PI;
                    const x = 300 - Math.cos(angle) * 110;
                    const y = 140 - Math.sin(angle) * 75;
                    return (
                      <g key={idx}>
                        <line x1="300" y1="140" x2={x} y2={y} stroke="#8b5cf6" strokeWidth="2" />
                        <circle cx={x} cy={y} r="6" fill="#8b5cf6" />
                      </g>
                    );
                  })}

                  {/* Nodes Labels */}
                  {/* Root node */}
                  <g>
                    <circle cx="300" cy="140" r="16" fill="#6366f1" className="animate-pulse" />
                    <text x="300" y="172" fill="#fff" textAnchor="middle" className="text-[10px] font-bold font-sans">
                      {selectedProduct.name}
                    </text>
                  </g>

                  {/* Similar Nodes */}
                  {graphSimilar.map((item, idx) => {
                    const angle = (idx / Math.max(1, graphSimilar.length)) * Math.PI;
                    const x = 300 - Math.cos(angle) * 110;
                    const y = 140 - Math.sin(angle) * 75;
                    return (
                      <text key={idx} x={x} y={y - 12} fill="#A7F3D0" textAnchor="middle" className="text-[9px] font-mono truncate max-w-[100px]">
                        {item.name}
                      </text>
                    );
                  })}

                  {/* Bought Together Nodes */}
                  {graphBoughtTogether.map((item, idx) => {
                    const angle = (idx / Math.max(1, graphBoughtTogether.length)) * Math.PI + Math.PI;
                    const x = 300 - Math.cos(angle) * 110;
                    const y = 140 - Math.sin(angle) * 75;
                    return (
                      <text key={idx} x={x} y={y + 16} fill="#DDD6FE" textAnchor="middle" className="text-[9px] font-mono truncate max-w-[100px]">
                        {item.name}
                      </text>
                    );
                  })}
                </svg>
              </div>

              {/* Recommendations Listing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Similar brands (Alternative if out of stock!) */}
                <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-left">
                  <h4 className="text-xs font-bold font-display text-emerald-400 mb-2 flex items-center gap-1.5 border-b border-white/5 pb-1.5">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    Similar Alternative Brands (Replacement)
                  </h4>
                  {graphSimilar.length === 0 ? (
                    <p className="text-[10px] text-gray-500">No alternate brands linked in current graph cluster.</p>
                  ) : (
                    <div className="space-y-2">
                      {graphSimilar.map((item, id) => (
                        <div key={id} className="flex justify-between items-center text-xs">
                          <span className="text-gray-300">{item.name}</span>
                          <span className="text-emerald-400 font-bold">₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bundle items bought together */}
                <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-left">
                  <h4 className="text-xs font-bold font-display text-[#c084fc] mb-2 flex items-center gap-1.5 border-b border-white/5 pb-1.5">
                    <span className="w-2 h-2 bg-violet-500 rounded-full" />
                    Frequently Bought Together (Bundles)
                  </h4>
                  {graphBoughtTogether.length === 0 ? (
                    <p className="text-[10px] text-gray-500">No bundled items found in this graph neighborhood.</p>
                  ) : (
                    <div className="space-y-2">
                      {graphBoughtTogether.map((item, id) => (
                        <div key={id} className="flex justify-between items-center text-xs">
                          <span className="text-gray-300">{item.name}</span>
                          <span className="text-purple-400 font-bold">₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RAZORPAY / STRIPE TEST PAYMENTS MODAL */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-[#111111] border border-white/10 rounded-3xl p-6 max-w-sm w-full text-[#e0e0e0] shadow-2xl relative text-left"
            >
              <button 
                onClick={() => setShowCheckout(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-2 bg-white/5 border border-white/10 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded text-[9px] font-mono tracking-widest font-bold">RAZORPAY</span>
                <span className="text-xs text-gray-400">Secure Test Checkout</span>
              </div>

              {checkoutStep === 'details' && (
                <div className="space-y-4">
                  <h3 className="font-bold font-display text-base text-white border-b border-white/5 pb-2">Confirm Shipping</h3>
                  <div className="bg-white/5 border border-white/5 p-3 rounded-xl space-y-1 text-xs text-gray-300">
                    <p><strong>Customer:</strong> {buyerName}</p>
                    <p><strong>Location:</strong> {locationName}</p>
                    <p><strong>Split deliveries:</strong> {splitGroups.length} separate shops</p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setCheckoutStep('payment')}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs shadow-md"
                    >
                      Process to Razorpay Portal
                    </button>
                  </div>
                </div>
              )}

              {checkoutStep === 'payment' && (
                <div className="space-y-4">
                  <h3 className="font-bold font-display text-base text-white">Select Gateway</h3>
                  
                  <div className="grid grid-cols-3 gap-2">
                    {['card', 'upi', 'wallet'].map((method) => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method as any)}
                        className={`py-2 text-[10px] font-bold font-mono border rounded-xl capitalize transition-all ${
                          paymentMethod === method 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                            : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="space-y-2 text-xs">
                      <div>
                        <label className="text-[10px] text-gray-400 font-semibold block mb-1">DUMMY CARD NUMBER:</label>
                        <input type="text" readOnly value="4111 •••• •••• 1111" className="w-full border py-2 px-3 border-white/5 bg-white/5 rounded-xl text-white font-mono" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-gray-400 font-semibold block mb-1">EXPIRY:</label>
                          <input type="text" readOnly value="12/29" className="w-full border py-2 px-3 border-white/5 bg-white/5 rounded-xl text-center text-white font-mono" />
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-400 font-semibold block mb-1">CVV:</label>
                          <input type="password" readOnly value="123" className="w-full border py-2 px-3 border-white/5 bg-white/5 rounded-xl text-center text-white" />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div className="py-4 text-center">
                      <div className="bg-black/60 border border-white/5 p-4 rounded-2xl inline-block mb-2">
                        {/* Simulated QR block */}
                        <div className="w-32 h-32 bg-slate-900 rounded flex items-center justify-center text-white text-[9px] font-mono bg-radial from-slate-900 to-indigo-950/65 border border-white/10">
                          [ UPI MOCK QR ]
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-500 font-mono">Scan QR code using GooglePay or Paytm</p>
                    </div>
                  )}

                  <div className="space-y-2 border-t border-white/5 pt-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Payable amount:</span>
                      <strong className="text-indigo-400 font-mono text-sm">₹{orderTotal}</strong>
                    </div>
                    <button
                      onClick={submitDummyOrder}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Authorize payment
                    </button>
                  </div>
                </div>
              )}

              {checkoutStep === 'processing' && (
                <div className="py-8 text-center space-y-4">
                  <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
                  <div>
                    <h3 className="font-bold text-sm text-white font-display">Validating Cryptographic Session</h3>
                    <p className="text-[10px] text-gray-400 mt-1">Contacting secure credit bank rails... splitting logistics</p>
                  </div>
                </div>
              )}

              {checkoutStep === 'success' && (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-sm border border-emerald-500/25">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white font-display text-base">Payment Authorized!</h3>
                    <p className="text-[10px] text-gray-400 mt-1">Order processed and splits dispatched successfully.</p>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-2.5 rounded-xl font-mono text-[9px] text-[#888888]">
                    ID: {lastOrderId}
                  </div>
                  <button
                    onClick={() => setShowCheckout(false)}
                    className="w-full bg-[#1e1e1e] hover:bg-[#2e2e2e] border border-white/10 text-white text-xs font-bold py-2 rounded-xl transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
