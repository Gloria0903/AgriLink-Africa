import { Router } from "express";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";
import { DetectDiseaseBody } from "@workspace/api-zod";

const router = Router();

const DISEASE_DATABASE = [
  {
    diseaseName: "Late Blight (Phytophthora infestans)",
    cropTypes: ["tomato", "potato"],
    keywords: ["brown", "dark", "spots", "water"],
    confidence: 0.87,
    description: "Late blight is a serious fungal disease caused by Phytophthora infestans. It appears as water-soaked, brownish-black lesions on leaves and stems. Under humid conditions, a white mold may appear on the underside of leaves.",
    treatment: "Apply copper-based fungicides or chlorothalonil immediately. Remove and destroy all infected plant material. Improve air circulation around plants. Avoid overhead watering.",
    severity: "high" as const,
    affectedArea: "Leaves, stems, and fruit",
    preventionTips: [
      "Use certified disease-free seeds",
      "Apply preventive fungicides during wet seasons",
      "Space plants adequately for good air circulation",
      "Avoid wetting foliage when irrigating",
      "Rotate crops annually",
    ],
  },
  {
    diseaseName: "Cassava Mosaic Disease",
    cropTypes: ["cassava", "manioc"],
    keywords: ["yellow", "mosaic", "curl", "mottled"],
    confidence: 0.91,
    description: "Cassava Mosaic Disease (CMD) is a devastating viral disease spread by whiteflies. Infected plants show characteristic yellow and green mosaic patterns on leaves, stunting, and leaf distortion.",
    treatment: "There is no cure for infected plants. Remove and destroy infected plants immediately. Control whitefly populations with insecticides or neem oil. Plant resistant varieties.",
    severity: "high" as const,
    affectedArea: "Leaves and shoots",
    preventionTips: [
      "Use CMD-resistant cassava varieties",
      "Source cuttings from certified disease-free material",
      "Control whitefly populations regularly",
      "Monitor fields regularly for early detection",
      "Eliminate infected plants promptly",
    ],
  },
  {
    diseaseName: "Maize Streak Virus",
    cropTypes: ["maize", "corn"],
    keywords: ["streak", "stripe", "yellow", "line"],
    confidence: 0.83,
    description: "Maize Streak Virus (MSV) causes characteristic pale yellow-white streaks along the veins of maize leaves. It is spread by leafhoppers. Severely infected plants are stunted and produce little or no grain.",
    treatment: "Apply insecticides to control leafhopper vectors. Plant resistant hybrid varieties. Early planting can help avoid peak leafhopper populations.",
    severity: "medium" as const,
    affectedArea: "Leaves and whole plant",
    preventionTips: [
      "Plant MSV-resistant maize varieties",
      "Plant early in the season before leafhopper peak",
      "Apply systemic insecticides at planting",
      "Remove volunteer maize plants around fields",
      "Practice crop rotation",
    ],
  },
  {
    diseaseName: "Bean Angular Leaf Spot",
    cropTypes: ["bean", "legume"],
    keywords: ["angular", "brown", "tan", "spots"],
    confidence: 0.78,
    description: "Angular leaf spot is caused by the fungus Phaeoisariopsis griseola. It causes angular, water-soaked lesions that turn brown to gray on leaves, pods, and stems. Severely affected leaves drop prematurely.",
    treatment: "Apply mancozeb or copper-based fungicides. Remove infected plant debris. Plant resistant varieties where available.",
    severity: "medium" as const,
    affectedArea: "Leaves, pods, and stems",
    preventionTips: [
      "Use disease-free certified seeds",
      "Avoid working in the field when plants are wet",
      "Practice crop rotation",
      "Apply foliar fungicides preventively",
      "Maintain adequate plant spacing",
    ],
  },
  {
    diseaseName: "Healthy Plant",
    cropTypes: ["all"],
    keywords: ["healthy", "green", "normal"],
    confidence: 0.95,
    description: "Your crop appears to be healthy with no visible signs of disease. Continue with good agricultural practices to maintain plant health.",
    treatment: "No treatment needed. Continue regular monitoring and preventive care.",
    severity: "low" as const,
    affectedArea: "None detected",
    preventionTips: [
      "Maintain regular field monitoring",
      "Ensure proper fertilization and irrigation",
      "Practice integrated pest management",
      "Rotate crops to prevent disease buildup",
      "Use certified disease-free planting materials",
    ],
  },
];

router.post("/detect", requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = DetectDiseaseBody.parse(req.body);

    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simulate disease detection based on crop type hint
    const cropType = (body.cropType || "").toLowerCase();

    let result;
    if (cropType.includes("tomato") || cropType.includes("potato")) {
      result = DISEASE_DATABASE[0];
    } else if (cropType.includes("cassava") || cropType.includes("manioc")) {
      result = DISEASE_DATABASE[1];
    } else if (cropType.includes("maize") || cropType.includes("corn")) {
      result = DISEASE_DATABASE[2];
    } else if (cropType.includes("bean") || cropType.includes("legume")) {
      result = DISEASE_DATABASE[3];
    } else {
      // Randomly select from diseases (simulate AI uncertainty with weighted random)
      const rand = Math.random();
      if (rand < 0.15) {
        result = DISEASE_DATABASE[4]; // Healthy
      } else {
        const diseaseIndex = Math.floor(Math.random() * 4);
        result = DISEASE_DATABASE[diseaseIndex];
      }
    }

    // Add slight confidence variation to make it feel realistic
    const confidenceVariation = (Math.random() * 0.1) - 0.05;
    const confidence = Math.min(0.99, Math.max(0.60, result.confidence + confidenceVariation));

    res.json({
      diseaseName: result.diseaseName,
      confidence: parseFloat(confidence.toFixed(2)),
      description: result.description,
      treatment: result.treatment,
      severity: result.severity,
      affectedArea: result.affectedArea,
      preventionTips: result.preventionTips,
    });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
