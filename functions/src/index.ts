/**
 * Firebase Cloud Functions - Main Entry Point
 * 
 * 这些函数替代原有的 Supabase Edge Functions
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import cors from "cors";

// Initialize Firebase Admin SDK
admin.initializeApp();

// CORS middleware
const corsHandler = cors({ origin: true });

// Database references
const db = admin.firestore();

/**
 * Health check endpoint
 */
export const healthCheck = functions.https.onRequest((req, res) => {
  corsHandler(req, res, () => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });
});

/**
 * Recommend songs based on user preferences and learning goals
 * 替代: /recommend-songs
 */
export const recommendSongs = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      // Verify authentication
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const token = authHeader.split("Bearer ")[1];
      const decodedToken = await admin.auth().verifyIdToken(token);
      const userId = decodedToken.uid;

      // Get user profile for personalization
      const userDoc = await db.collection("users").doc(userId).get();
      const userProfile = userDoc.data();

      // Sample song recommendations (in production, this would use AI/ML)
      const recommendations = [
        {
          id: "1",
          title: "Shape of You",
          artist: "Ed Sheeran",
          level: "intermediate",
          topics: ["love", "relationships"],
          pronunciation_focus: ["vowel sounds", "linking"],
        },
        {
          id: "2",
          title: "Someone Like You",
          artist: "Adele",
          level: "intermediate",
          topics: ["emotions", "memories"],
          pronunciation_focus: ["intonation", "connected speech"],
        },
        {
          id: "3",
          title: "Perfect",
          artist: "Ed Sheeran",
          level: "beginner",
          topics: ["love", "romance"],
          pronunciation_focus: ["stress patterns", "rhythm"],
        },
      ];

      res.json({
        success: true,
        recommendations,
        personalized: !!userProfile,
      });
    } catch (error: any) {
      console.error("Error in recommendSongs:", error);
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Sentence Builder API
 * 替代: /sentence-builder/*
 */
export const sentenceBuilder = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    const path = req.path;
    
    try {
      // Verify authentication
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const token = authHeader.split("Bearer ")[1];
      await admin.auth().verifyIdToken(token);

      if (path.includes("/templates")) {
        // Return sentence templates
        const templates = [
          {
            id: "1",
            category: "opinion",
            template: "I believe that... because...",
            example: "I believe that technology improves our lives because it makes communication easier.",
          },
          {
            id: "2",
            category: "comparison",
            template: "While... on the other hand...",
            example: "While some people prefer city life, on the other hand, others enjoy the peace of rural areas.",
          },
          {
            id: "3",
            category: "cause-effect",
            template: "Due to..., ... has resulted in...",
            example: "Due to climate change, extreme weather has resulted in more frequent natural disasters.",
          },
        ];
        res.json({ success: true, templates });
      } else if (path.includes("/practice")) {
        // Handle practice submission
        // Validate that sentence is provided
        if (!req.body.sentence) {
          res.status(400).json({ error: "Sentence is required" });
          return;
        }
        
        // Simple feedback (in production, use AI for analysis)
        const feedback = {
          score: Math.floor(Math.random() * 3) + 7, // 7-9
          grammar: "Good sentence structure",
          vocabulary: "Appropriate word choice",
          suggestions: ["Consider using more advanced vocabulary", "Try varying sentence length"],
        };
        
        res.json({ success: true, feedback });
      } else {
        res.status(404).json({ error: "Endpoint not found" });
      }
    } catch (error: any) {
      console.error("Error in sentenceBuilder:", error);
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Membership Management API
 * 替代: /membership/*
 */
export const membership = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      // Verify authentication
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const token = authHeader.split("Bearer ")[1];
      const decodedToken = await admin.auth().verifyIdToken(token);
      const userId = decodedToken.uid;

      const method = req.method;
      const path = req.path;

      if (method === "GET" && path.includes("/status")) {
        // Get membership status
        const userDoc = await db.collection("users").doc(userId).get();
        const userData = userDoc.data();
        
        res.json({
          success: true,
          membership: {
            level: userData?.membershipLevel || "free",
            expiresAt: userData?.membershipExpiresAt || null,
            features: getMembershipFeatures(userData?.membershipLevel || "free"),
          },
        });
      } else if (method === "POST" && path.includes("/upgrade")) {
        // Handle membership upgrade (stub - integrate with payment provider)
        const { plan } = req.body;
        
        // In production, this would integrate with Stripe or similar
        res.json({
          success: true,
          message: "Membership upgrade initiated",
          redirectUrl: `/payment?plan=${plan}`,
        });
      } else {
        res.status(404).json({ error: "Endpoint not found" });
      }
    } catch (error: any) {
      console.error("Error in membership:", error);
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Progress Tracking API
 * 替代: /progress/*
 */
export const progress = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      // Verify authentication
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const token = authHeader.split("Bearer ")[1];
      const decodedToken = await admin.auth().verifyIdToken(token);
      const userId = decodedToken.uid;

      const method = req.method;
      const path = req.path;

      if (method === "GET" && path.includes("/stats")) {
        // Get progress statistics
        const statsDoc = await db.collection("users").doc(userId).collection("progress").doc("stats").get();
        
        res.json({
          success: true,
          stats: statsDoc.exists ? statsDoc.data() : getDefaultStats(),
        });
      } else if (method === "POST" && path.includes("/session")) {
        // Record new practice session
        const sessionData = req.body;
        
        const sessionRef = await db
          .collection("users")
          .doc(userId)
          .collection("sessions")
          .add({
            ...sessionData,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        
        // Update stats
        await updateProgressStats(userId, sessionData);
        
        res.json({
          success: true,
          sessionId: sessionRef.id,
        });
      } else if (method === "POST" && path.includes("/export")) {
        // Export progress report
        const [stats, sessions, goals] = await Promise.all([
          db.collection("users").doc(userId).collection("progress").doc("stats").get(),
          db.collection("users").doc(userId).collection("sessions").orderBy("createdAt", "desc").limit(50).get(),
          db.collection("users").doc(userId).collection("goals").get(),
        ]);
        
        const report = {
          generatedAt: new Date().toISOString(),
          stats: stats.data(),
          sessions: sessions.docs.map(doc => ({ id: doc.id, ...doc.data() })),
          goals: goals.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        };
        
        res.json({
          success: true,
          report,
        });
      } else {
        res.status(404).json({ error: "Endpoint not found" });
      }
    } catch (error: any) {
      console.error("Error in progress:", error);
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Phone Verification API
 * 替代: /account/phone/*
 */
export const phoneVerification = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const token = authHeader.split("Bearer ")[1];
      const decodedToken = await admin.auth().verifyIdToken(token);
      const userId = decodedToken.uid;

      const method = req.method;
      const path = req.path;

      if (method === "POST" && path.includes("/send")) {
        const { phoneNumber } = req.body;
        
        // In production, integrate with SMS provider (Twilio, etc.)
        // For now, generate a mock verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store verification code (expires in 5 minutes)
        await db.collection("verifications").doc(userId).set({
          phoneNumber,
          code: verificationCode,
          expiresAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() + 5 * 60 * 1000)),
        });
        
        console.log(`Verification code for ${phoneNumber}: ${verificationCode}`); // Remove in production
        
        res.json({
          success: true,
          message: "Verification code sent",
        });
      } else if (method === "POST" && path.includes("/verify")) {
        const { code } = req.body;
        
        const verificationDoc = await db.collection("verifications").doc(userId).get();
        const verificationData = verificationDoc.data();
        
        if (!verificationData) {
          res.status(400).json({ error: "No verification pending" });
          return;
        }
        
        if (verificationData.code !== code) {
          res.status(400).json({ error: "Invalid code" });
          return;
        }
        
        if (verificationData.expiresAt.toDate() < new Date()) {
          res.status(400).json({ error: "Code expired" });
          return;
        }
        
        // Update user's phone number
        await db.collection("users").doc(userId).update({
          phone: verificationData.phoneNumber,
          phoneVerified: true,
        });
        
        // Clean up verification
        await db.collection("verifications").doc(userId).delete();
        
        res.json({
          success: true,
          message: "Phone verified successfully",
        });
      } else {
        res.status(404).json({ error: "Endpoint not found" });
      }
    } catch (error: any) {
      console.error("Error in phoneVerification:", error);
      res.status(500).json({ error: error.message });
    }
  });
});

// Helper functions
function getMembershipFeatures(level: string): string[] {
  const features: Record<string, string[]> = {
    free: ["Basic practice", "Limited questions", "Community access"],
    basic: ["Unlimited practice", "All questions", "Progress tracking", "Email support"],
    pro: ["Everything in Basic", "AI feedback", "1-on-1 coaching", "Priority support"],
  };
  return features[level] || features.free;
}

function getDefaultStats() {
  return {
    totalPracticeTime: 0,
    totalSessions: 0,
    averageScore: 0,
    currentStreak: 0,
    longestStreak: 0,
    strengthAreas: [],
    weaknessAreas: [],
    bandScoreProgress: [],
  };
}

async function updateProgressStats(userId: string, sessionData: any) {
  const statsRef = db.collection("users").doc(userId).collection("progress").doc("stats");
  const statsDoc = await statsRef.get();
  const currentStats = statsDoc.exists ? statsDoc.data() : getDefaultStats();
  
  const updatedStats = {
    ...currentStats,
    totalPracticeTime: (currentStats?.totalPracticeTime || 0) + (sessionData.duration || 0),
    totalSessions: (currentStats?.totalSessions || 0) + 1,
    lastPracticeDate: admin.firestore.FieldValue.serverTimestamp(),
  };
  
  await statsRef.set(updatedStats, { merge: true });
}
