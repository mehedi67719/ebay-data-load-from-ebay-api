const express = require("express");
const axios = require("axios");
const EbayAuthToken = require("ebay-oauth-nodejs-client"); // লাইব্রেরি ইমপোর্ট
require("dotenv").config();

const app = express();
const PORT = 5000;


const ebayAuthToken = new EbayAuthToken({
  clientId: process.env.EBAY_CLIENT_ID,
  clientSecret: process.env.EBAY_CLIENT_SECRET,
  redirectUri: "http://localhost:5000/"
});


const getDynamicToken = async () => {
  try {

    const tokenResponse = await ebayAuthToken.getApplicationToken("PRODUCTION");

    const parsedToken = JSON.parse(tokenResponse);
    return parsedToken.access_token;
  } catch (error) {
    console.error("Error getting eBay token from library:", error);
    return null;
  }
};

app.get("/api/ebay-products", async (req, res) => {
  try {
    const searchQuery = req.query.search || "drone";
    const dynamicToken = await getDynamicToken();

    if (!dynamicToken) {
      return res.status(500).json({ error: "Could not generate token" });
    }

    const ebayUrl = `https://api.ebay.com/buy/browse/v1/item_summary/search?q=${searchQuery}&limit=10`;

    const response = await axios.get(ebayUrl, {
      headers: {
        Authorization: `Bearer ${dynamicToken}`,
        "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
        "X-EBAY-C-ENDUSERCTX": "affiliateCampaignId=YOUR_ID,affiliateReferenceId=YOUR_REF",
      },
    });

    res.json(response.data.itemSummaries);
  } catch (error) {
    console.error("API Error:", error.response ? error.response.data : error.message);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});