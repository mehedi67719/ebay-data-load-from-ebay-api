const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
const PORT = 5000;

const getEbayToken = async () => {
  try {
    const auth = Buffer.from(
      `${process.env.EBAY_CLIENT_ID}:${process.env.EBAY_CLIENT_SECRET}`,
    ).toString("base64");

    const response = await axios.post(
      "https://api.ebay.com/identity/v1/oauth2/token",
      "grant_type=client_credentials&scope=https://api.ebay.com/oauth/api_scope",
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${auth}`,
        },
      },
    );

    return response.data.access_token;
  } catch (error) {
    console.error(
      "Error getting eBay token:",
      error.response ? error.response.data : error.message,
    );
    return null;
  }
};



app.get("/api/ebay-products", async (req, res) => {
  try {
    const searchQuery = req.query.search || "drone";

    const dynamicToken = await getEbayToken();

    if (!dynamicToken) {
      return res.status(500).json({ error: "Could not generate token" });
    }

    const ebayUrl = `https://api.ebay.com/buy/browse/v1/item_summary/search?q=${searchQuery}&limit=10`;

    const response = await axios.get(ebayUrl, {
      headers: {
        Authorization: `Bearer ${dynamicToken}`,
        "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
        "X-EBAY-C-ENDUSERCTX":
          "affiliateCampaignId=YOUR_ID,affiliateReferenceId=YOUR_REF",
      },
    });

    res.json(response.data.itemSummaries);
  } catch (error) {
    console.error(
      "API Error:",
      error.response ? error.response.data : error.message,
    );
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
