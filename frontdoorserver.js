require('dotenv').config();
const express = require('express');
const jsforce = require('jsforce');
const path = require('path');

const {
  SF_USERNAME,
  SF_PASSWORD,
  SF_SECURITY_TOKEN,
  SF_DOMAIN,
  RET_URL,
  PORT = 3000
} = process.env;

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

// Route to redirect user to Lightning app
app.get('/open-bingo', async (req, res) => {
  try {
    const conn = new jsforce.Connection({
      loginUrl: `https://${SF_DOMAIN}` // Use login.salesforce.com if not sandbox
    });

    // Combine password + security token
    const fullPassword = SF_PASSWORD + (SF_SECURITY_TOKEN || '');

    // Login via SOAP -> get sessionId
    await conn.login(SF_USERNAME, fullPassword);

    const sessionId = conn.accessToken;
	const redirectUrl = `${conn.instanceUrl}/secur/frontdoor.jsp?sid=${encodeURIComponent(conn.accessToken)}&retURL=${encodeURIComponent('/shivamindtree/LightningBingoApp.app')}`;

    // Redirect user browser directly
    res.redirect(redirectUrl);

  } catch (err) {
    console.error('Login or redirect failed:', err);
    res.status(500).send('Unable to redirect to Salesforce. Check server logs.');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('SF_USERNAME:', process.env.SF_USERNAME);
console.log('SF_DOMAIN:', process.env.SF_DOMAIN);
  console.log(`Visit http://localhost:${PORT}/open-bingo to open Salesforce app`);
});
