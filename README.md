# Pharos Vision 🌊

**Professional benthic image classification for marine research**

Pharos Vision is a clean, professional web application for classifying underwater photos using AI. Built with Next.js 14, Firebase, and a modern ocean-inspired design, it provides researchers with powerful tools for benthic survey analysis.

## ✨ Features

- 🔐 **Google Authentication** - Secure sign-in with Firebase Auth
- 📸 **Drag & Drop Upload** - Easy image upload with progress tracking
- 🤖 **AI Classification** - YOLO-powered species detection (7 marine species)
- 📊 **Analytics Dashboard** - Interactive charts and data visualization
- 📤 **Data Export** - Download results as CSV or JSON
- 🎨 **Ocean Theme** - Beautiful, professional UI inspired by marine environments
- ⚡ **Real-time Updates** - Live processing status and results
- 🔒 **Secure Storage** - Firebase Storage with proper access controls

## 🐠 Supported Species

The AI model classifies 7 common benthic species:

- **Scallop** 🐚 - Bivalve mollusks
- **Roundfish** 🐟 - Common fish species
- **Crab** 🦀 - Crustaceans
- **Whelk** 🐌 - Gastropod mollusks
- **Skate** 🐠 - Cartilaginous fish
- **Flatfish** 🐟 - Demersal fish
- **Eel** 🐍 - Elongated fish

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Firebase CLI (`npm install -g firebase-tools`)
- Google Cloud account for Firebase

### 1. Clone and Install

```bash
git clone <repository-url>
cd Marine_Final
npm install
cd functions && npm install && cd ..
```

### 2. Firebase Setup

1. **Create Firebase Project**
   ```bash
   firebase login
   firebase init
   ```
   Select: Firestore, Functions, Storage, and Hosting

2. **Enable Services**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication → Sign-in method → Google
   - Enable Firestore Database
   - Enable Cloud Storage
   - Enable Cloud Functions

3. **Configure Environment**
   ```bash
   cp env.example .env.local
   ```
   Fill in your Firebase configuration values from the console.

### 3. Development

```bash
# Start Firebase emulators
npm run firebase:emulators

# In another terminal, start Next.js
npm run dev
```

Visit `http://localhost:3000` to see the application!

### 4. Deploy to Production

```bash
# Deploy Functions
npm run firebase:deploy

# Deploy Next.js app (using Vercel or similar)
npm run build
```

## 🏗️ Architecture

### Frontend (Next.js 14)
- **App Router** - Modern routing with layouts
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first styling
- **shadcn/ui** - Beautiful component library
- **React Query** - Server state management
- **Zustand** - Client state management

### Backend (Firebase)
- **Authentication** - Google OAuth
- **Firestore** - NoSQL database
- **Storage** - Image file storage
- **Cloud Functions** - Serverless inference
- **Security Rules** - Access control

### Data Flow
1. User uploads image → Firebase Storage
2. Image metadata → Firestore
3. Cloud Function processes image → AI inference
4. Results → Firestore predictions collection
5. Frontend displays results with real-time updates

## 📁 Project Structure

```
├── app/                          # Next.js App Router
│   ├── (public)/                 # Public pages
│   │   └── page.tsx             # Landing page
│   ├── signin/                   # Authentication
│   └── app/(protected)/          # Protected routes
│       ├── page.tsx             # Projects dashboard
│       └── project/[id]/        # Project-specific pages
│           └── survey/[sid]/    # Survey pages
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── AuthGate.tsx            # Route protection
│   ├── UploadDropzone.tsx      # File upload
│   ├── ImageCard.tsx           # Image display
│   ├── ProbabilityBars.tsx     # Classification results
│   ├── ChartsPanel.tsx         # Analytics charts
│   └── ExportButtons.tsx       # Data export
├── lib/                         # Utilities and config
│   ├── firebase.client.ts      # Firebase client setup
│   ├── firebase.server.ts      # Firebase admin setup
│   ├── auth.tsx                # Authentication logic
│   ├── api.ts                  # API helpers
│   ├── types.ts                # TypeScript definitions
│   └── exif.ts                 # EXIF data parsing
├── functions/                   # Cloud Functions
│   ├── src/
│   │   ├── index.ts            # Function definitions
│   │   └── inference/          # AI model logic
│   │       ├── model.ts        # YOLO model (STUB)
│   │       └── run.ts          # Inference pipeline
│   └── package.json            # Functions dependencies
└── styles/                      # Global styles
    └── globals.css             # TailwindCSS + custom styles
```

## 🤖 AI Model Integration

### Current Implementation (STUB)
The app currently uses a **stub model** that generates random predictions for demonstration purposes.

### Production Integration
To integrate a real YOLO model:

1. **Replace the stub in `functions/src/inference/model.ts`:**
   ```typescript
   // TODO: Replace this stub with your trained YOLO model
   export async function predict(imageBuffer: Buffer): Promise<PredictionResult> {
     // Load your YOLO model
     const model = await tf.loadLayersModel('gs://your-bucket/yolo-model.json');
     
     // Preprocess image
     const tensor = tf.node.decodeImage(imageBuffer);
     const resized = tf.image.resizeBilinear(tensor, [640, 640]);
     const normalized = resized.div(255.0);
     const batched = normalized.expandDims(0);
     
     // Run inference
     const predictions = await model.predict(batched);
     const results = await predictions.array();
     
     // Post-process results
     return processYOLOOutput(results);
   }
   ```

2. **Upload your model files to Firebase Storage:**
   ```bash
   gsutil cp your-model.json gs://your-bucket/
   gsutil cp your-model.weights gs://your-bucket/
   ```

3. **Update model metadata in the prediction results**

### Model Requirements
- Input: 640x640 RGB images
- Output: 7 species classes with probabilities
- Runtime: < 5 seconds per image
- Format: TensorFlow.js compatible

## 🔧 Configuration

### Environment Variables

Create `.env.local` with your Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_USE_EMULATORS=false
```

### Firebase Security Rules

The app includes comprehensive security rules:
- **Firestore**: Project-based access control
- **Storage**: Survey-scoped image uploads
- **Functions**: Authenticated access only

### Customization

- **Species Classes**: Update `lib/types.ts` and `functions/src/inference/model.ts`
- **UI Theme**: Modify `tailwind.config.js` and `styles/globals.css`
- **File Limits**: Adjust `storage.rules` and upload validation

## 📊 Database Schema

### Firestore Collections

```typescript
// projects/{projectId}
{
  name: string;
  description?: string;
  createdAt: Date;
  members: string[]; // user IDs
}

// surveys/{surveyId}
{
  projectId: string;
  name: string;
  createdAt: Date;
  notes?: string;
}

// images/{imageId}
{
  surveyId: string;
  filename: string;
  storagePath: string;
  status: "uploaded" | "processing" | "done" | "error";
  createdAt: Date;
  exif?: { capturedAt?: Date };
}

// predictions/{imageId}
{
  model: string;
  topClass: Species;
  topProb: number;
  probs: Record<Species, number>;
  runtimeMs: number;
  updatedAt: Date;
}
```

### Storage Structure
```
/surveys/{surveyId}/images/{uuid}.jpg
```

## 🚀 Deployment

### Firebase Functions
```bash
cd functions
npm run build
firebase deploy --only functions
```

### Next.js App (Vercel)
```bash
npm run build
# Deploy to Vercel or your preferred platform
```

### Environment Setup
- Set production environment variables
- Configure Firebase project settings
- Update security rules if needed
- Test with real images

## 🔍 Development

### Local Development
```bash
# Start emulators
npm run firebase:emulators

# Start Next.js
npm run dev

# Build functions
cd functions && npm run build && cd ..
```

### Testing
```bash
# Run linting
npm run lint

# Type checking
npx tsc --noEmit
```

### Debugging
- Use Firebase Emulator UI: `http://localhost:4000`
- Check browser console for client errors
- Monitor Cloud Function logs: `firebase functions:log`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 TODO / Future Enhancements

- [ ] **Real YOLO Model Integration** - Replace stub with trained model
- [ ] **Detection Boxes** - Add bounding box visualization
- [ ] **Batch Processing** - Process multiple images simultaneously
- [ ] **Manual Review** - Expert validation workflow
- [ ] **Advanced Analytics** - Time series, trends, comparisons
- [ ] **API Endpoints** - RESTful API for external access
- [ ] **Mobile App** - React Native companion app
- [ ] **Multi-language** - Internationalization support

## 🐛 Troubleshooting

### Common Issues

**"Firebase not initialized"**
- Check environment variables
- Ensure Firebase project is properly configured

**"Upload fails"**
- Verify Storage rules
- Check file size limits (50MB max)
- Ensure user is authenticated

**"Functions timeout"**
- Increase timeout in `functions/src/index.ts`
- Optimize model inference time

**"Emulator connection issues"**
- Restart emulators: `firebase emulators:start`
- Check port conflicts
- Clear browser cache

### Getting Help

- Check [Firebase Documentation](https://firebase.google.com/docs)
- Review [Next.js Documentation](https://nextjs.org/docs)
- Open an issue on GitHub

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Firebase** - Backend infrastructure
- **Next.js** - React framework
- **TailwindCSS** - Styling framework
- **shadcn/ui** - Component library
- **Marine Research Community** - Inspiration and use cases

---

**Built with ❤️ for marine research**

*Pharos Vision - Illuminating the depths of marine biodiversity through AI-powered image classification.*
