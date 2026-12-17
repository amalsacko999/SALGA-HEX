require('dotenv').config();
module.exports = {
  BOT_NAME: 'SALGA-HEX',
  VERSION: '1.0.0',
  PORT: Number(process.env.PORT) || 3000,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'SALGADO-224',
  MAX_SESSIONS: Number(process.env.MAX_SESSIONS) || 150,
  PUBLIC_URL: process.env.PUBLIC_URL || '',
  MENU_IMAGE: 'https://i.ibb.co/kgq20rDk/file-00000000913481f499d8b0a65108f448.png',
  CHANNEL_NAME: '📶 𝗖𝗘𝗡𝗧𝗥𝗔𝗟-𝗛𝗘𝗫 🤖',
  CHANNEL_LINK: 'https://whatsapp.com/channel/0029VbDCmVWISTkNEy1D3p3H',
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  OWNER: { name: 'Salgado', number: '224663109041' },
  CREATORS: [
    { name: 'Ibrahima Sory Sacko', number: '224621963059' },
    { name: 'Salgado', number: '224663109041' }
  ],
  // Numéros toujours considérés comme propriétaires du système
  SUDO: ['224621963059', '224663109041']
};
