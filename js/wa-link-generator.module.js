// /**
//  * Node.js module wrapper for WALinkGenerator.
//  * Extracts the pure logic from main.js for testability.
//  */

// const WA_TEMPLATES = {
//   free_trial: { message: 'Halo, saya ingin konsultasi gratis di MOLAGINA', requiredContext: [] },
//   menu_order: {
//     message: "Halo, saya ingin memesan {item} dari menu MOLAGINA CLUB",
//     requiredContext: ["item"]
//   },
//   class_booking: {
//     message: "Halo, saya ingin booking kelas {className} di MOLAGINA Studio",
//     requiredContext: ["className"]
//   },
//   package_inquiry: {
//     message: "Halo, saya ingin tanya tentang paket {packageName} di MOLAGINA Fight Club",
//     requiredContext: ["packageName"]
//   },
//   general_contact: {
//     message: "Halo, saya ingin bertanya tentang {floor} MOLAGINA",
//     requiredContext: ["floor"]
//   }
// };

// function getTemplate(templateKey, context) {
//   var template;

//   if (!WA_TEMPLATES[templateKey]) {
//     template = WA_TEMPLATES.general_contact;
//   } else {
//     template = WA_TEMPLATES[templateKey];
//   }

//   var message = template.message;
//   var ctx = context || {};

//   message = message.replace(/\{(\w+)\}/g, function (match, key) {
//     if (ctx[key] !== undefined && ctx[key] !== null) {
//       return String(ctx[key]);
//     }
//     return '';
//   });

//   return message.replace(/\s{2,}/g, ' ').trim();
// }

// function encodeMessage(message) {
//   return encodeURIComponent(message);
// }

// function generate(phoneNumber, templateKey, context) {
//   var cleanPhone = String(phoneNumber || '').replace(/\D/g, '');

//   if (cleanPhone.length < 8 || cleanPhone.length > 15) {
//     return null;
//   }

//   var message = getTemplate(templateKey, context);
//   var encoded = encodeMessage(message);

//   return 'https://wa.me/' + cleanPhone + '?text=' + encoded;
// }

// module.exports = {
//   WA_TEMPLATES,
//   getTemplate,
//   encodeMessage,
//   generate
// };
