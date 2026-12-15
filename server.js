const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "50kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/translate", async (req, res) => {
  try {
    const { text, source, target } = req.body || {};

    if (!text || !source || !target) {
      return res.status(400).json({
        error: "Please enter text and select both languages."
      });
    }

    if (source === target) {
      return res.status(400).json({
        error: "Please select two different languages."
      });
    }

    const params = new URLSearchParams({
      q: text,
      langpair: `${source}|${target}`
    });

    const apiResponse = await fetch(
      `https://api.mymemory.translated.net/get?${params.toString()}`
    );

    if (!apiResponse.ok) {
      throw new Error(`Translation service returned HTTP ${apiResponse.status}.`);
    }

    const data = await apiResponse.json();

    if (Number(data.responseStatus) !== 200) {
      throw new Error(data.responseDetails || "The translation service could not translate this text.");
    }

    const translatedText = data.responseData?.translatedText;
    if (!translatedText) {
      throw new Error("The translation service returned an empty result.");
    }

    res.json({ translatedText });
  } catch (error) {
    console.error("Translation error:", error.message);
    res.status(502).json({
      error: error.message || "Translation service is temporarily unavailable."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Pool Translation running at http://localhost:${PORT}`);
});
