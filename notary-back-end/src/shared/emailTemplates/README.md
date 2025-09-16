# Usage

```javascript
// Utils

// Get template
const getTemplate = templateName => fs.readFileSync(
  path.resolve(__dirname, 'templates', `${templateName}.html`),
  'utf8',
);
// Apply template
const applyDefaultTemplate = (content) => {
  let newTemplate = defaultTemplate.replace('[MAIN_CONTENT]', content);
  newTemplate = newTemplate.replace('[EMAIL-HEADER_TOP]', `${awsStorage}/email-header.jpg`);
  newTemplate = newTemplate.replace('[EMAIL-LOGO]', `${awsStorage}/logo-small-black.png`);
  newTemplate = newTemplate.replace('[FACEBOOK-ICON]', `${awsStorage}/facebook.png`);
  newTemplate = newTemplate.replace('[TWITTER-ICON]', `${awsStorage}/twitter.png`);
  newTemplate = newTemplate.replace('[LINKEDIN-ICON]', `${awsStorage}/linkedin.png`);
  newTemplate = newTemplate.replace('[GOOGLE-ICON]', `${awsStorage}/google.png`);
  return newTemplate;
};

// default template
const defaultTemplate = getTemplate('default-template');
// other template
const otherTemplate = getTemplate('other-template');

// Example
export default {
  otherTemplate: {
    subject: 'NotaryOnline - Reset Password',
    html: applyDefaultTemplate(otherTemplate),
  },
};
```