# Smarter BlinkIt

Smarter BlinkIt is an AI-powered local marketplace designed to revolutionize hyperlocal storefront shopping. It features biometric dual-login with face recognition, smart shopping cart auto-filling from recipes, and predictive analytics.

## 🚀 Live Demo

Experience the live application here:
- **Live Application URL**: [Smarter BlinkIt Live](https://ais-pre-xl4ixv437ncputbtcfwp42-607883720311.asia-southeast1.run.app)
- **Development Preview**: [Smarter BlinkIt Dev](https://ais-dev-xl4ixv437ncputbtcfwp42-607883720311.asia-southeast1.run.app)

---

## ✨ Key Features

- **Biometric Dual Login**: Simulated face bio-recognition scanning to quickly authenticate buyers or sellers with real-time feedback loops.
- **Recipe Smart-Search**: Describe any recipe, request, or list, and have AI parse and auto-fill your cart with relevant items dynamically.
- **Barcode Scanner**: Integrated camera and wholesale barcode scanner system for inventory updates and instant stock analysis.
- **Smart Cart Splitting**: Optimizes purchasing and shipping splits across multiple local shops.
- **Similarity Recommender**: Built-in Graph-based Neo4j-style query parser and collaborative recommendation engines.
- **Smarter Predictive Maps**: Location-based maps to predict demand, sales hubs, and route dispatching.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Motion (Animations)
- **Backend / Proxy**: Express, server-side Node.js proxying for secure AI interactions
- **AI Core**: Google GenAI SDK (Gemini API)
- **Visuals & Icons**: Lucide React icons, styled sleek dark theme

---

## 💻 Getting Started Locally

### Prerequisites

- Node.js (v18 or higher)
- npm (Node Package Manager)

### Installation

1. **Extract/Clone the Project**:
   ```bash
   git clone https://github.com/prarthanasingla321-rgb/Smarter-Blinkit.git
   cd Smarter-Blinkit
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and specify your key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
