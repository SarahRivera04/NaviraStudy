const aiService = require("../services/ai-service");
const MAX_MESSAGE_LENGTH = 2000;

//POST /chat - receives messages from the user and returns AI reply
exports.chat = async (req, res) => {
    const { message, history } = req.body;
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ success: false, message: "Message is required." });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({
            success: false,
            message: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`
        });
    }

    try {
        const reply = await aiService.generativeResponse(message.trim(), history);
        res.status(200).json({ success: true, reply });
    } catch (error) {
        console.error("Gemini error:", error);
        res.status(503).json({
            success: false,
            reply: "Polaris is temporarily unavailable because the AI service is busy. Please try again in a few moments."
        });
    }
};

//POST /evaluate - Recieves a term, definition asn the user's explination and asks the AI to evaluate it. 
exports.evaluate = async (req, res) => {
    const { term, definition, explanation } = req.body;
    const valid = [term, definition, explanation].every(v => typeof v === "string" && v.trim());
    if (!valid) {
        return res.status(400).json({ success: false, message: "Term, definition and explanation are required." });
    }
    if (term.length > 500 || definition.length > 2000 || explanation.length > 2000) {
        return res.status(400).json({ success: false, message: "That text is too long." });
    }

    try {
        const result = await aiService.evaluateExplanation({
            term: term.trim(), definition: definition.trim(), explanation: explanation.trim()
        });
        res.status(200).json({ success: true, ...result });
    } catch (error) {
        console.error("Evaluate error:", error);
        res.status(503).json({
            success: false,
            message: "Polaris couldn't check your explanation right now. Please try again in a moment."
        });
    }
};
