// A constrained customer can answer in several languages without leaking the solution.
const lines = [
  [
    [
      'Please turn my mother’s sari into a wedding bag. Keep the gold border.',
      'ये माँ की साड़ी है। बैग बना दीजिए, बस सुनहरा बॉर्डर बचना चाहिए।',
      'ಅಮ್ಮನ ಸೀರೆಯಿಂದ ಮದುವೆಗೆ ಬ್ಯಾಗ್ ಮಾಡಿ. ಚಿನ್ನದ ಅಂಚು ಉಳಿಯಬೇಕು.',
    ],
    ['Both sides?', 'दोनों तरफ़ बॉर्डर चाहिए?', 'ಎರಡೂ ಕಡೆ ಅಂಚು ಬೇಕೇ?'],
    [
      'Yes, one continuous border on each face. Please don’t join separate pieces.',
      'हाँ, दोनों तरफ़ पूरा बॉर्डर चाहिए। जोड़ मत लगाइए।',
      'ಹೌದು, ಎರಡೂ ಕಡೆ ಒಂದೇ ತುಂಡಿನ ಅಂಚು ಬೇಕು. ತುಂಡುಗಳನ್ನು ಜೋಡಿಸಬೇಡಿ.',
    ],
    ['Anything else to save?', 'और कुछ बचाना है?', 'ಇನ್ನೇನಾದರೂ ಉಳಿಸಬೇಕೇ?'],
    [
      'The printer needs one unbroken @ cm strip of that border for a keepsake invitation.',
      'एक ख़ास कार्ड के लिए प्रिंटर को उसी बॉर्डर का @ सेमी का पूरा टुकड़ा चाहिए।',
      'ಒಂದು ವಿಶೇಷ ಆಮಂತ್ರಣಕ್ಕೆ ಅದೇ ಅಂಚಿನ @ ಸೆಂ.ಮೀ. ಉದ್ದದ ಒಂದೇ ತುಂಡು ಬೇಕು.',
    ],
    ['What are the sizes?', 'नाप क्या है?', 'ಅಳತೆ ಎಷ್ಟು?'],
    [
      'The cloth is 100 × 80 cm. Cut two 40 × 35 cm panels, allowances included.',
      'कपड़ा 100 × 80 सेमी है। सिलाई सहित दो 40 × 35 सेमी के पैनल काटिए।',
      'ಬಟ್ಟೆ 100 × 80 ಸೆಂ.ಮೀ. ಎರಡು 40 × 35 ಸೆಂ.ಮೀ. ಭಾಗ ಬೇಕು.',
    ],
    ['Handles and lining?', 'हैंडल और अस्तर?', 'ಹಿಡಿಕೆ ಮತ್ತು ಒಳಬಟ್ಟೆ?'],
    ['I’ll supply those separately.', 'वे मैं अलग से दूँगी।', 'ಅವುಗಳನ್ನು ನಾನೇ ಕೊಡುತ್ತೇನೆ.'],
  ],
  [
    [
      'Can you do 200 wedding invitations for ₹3,000?',
      '₹3,000 में शादी के 200 कार्ड बना देंगे?',
      '₹3,000ಕ್ಕೆ 200 ಮದುವೆ ಆಮಂತ್ರಣ ಪತ್ರಗಳನ್ನು ಮಾಡಿಕೊಡುತ್ತೀರಾ?',
    ],
    ['What’s included?', 'क्या चाहिए?', 'ಏನೇನು ಬೇಕು?'],
    [
      'We need a matching envelope with each card, and delivery.',
      'हर कार्ड का एक लिफ़ाफ़ा और डिलीवरी चाहिए।',
      'ಪ್ರತಿ ಪತ್ರಕ್ಕೂ ಲಕೋಟೆ ಬೇಕು. ಮನೆಗೆ ತಲುಪಿಸಬೇಕು.',
    ],
    ['Can you collect?', 'ख़ुद ले जाएँगे?', 'ಬಂದು ತೆಗೆದುಕೊಳ್ಳುವಿರಾ?'],
    [
      'No, please include delivery in your quote.',
      'नहीं, डिलीवरी भी दाम में जोड़िए।',
      'ಇಲ್ಲ, ಮನೆಗೆ ತಲುಪಿಸುವ ವೆಚ್ಚವನ್ನೂ ಸೇರಿಸಿ.',
    ],
    ['Is the price flexible?', 'बजट बढ़ सकता है?', 'ಬಜೆಟ್ ಹೆಚ್ಚಿಸಬಹುದೇ?'],
    [
      'Up to ₹3,500 if you include the envelopes. ₹3,000 if we provide them.',
      'लिफ़ाफ़ों सहित ₹3,500 तक। लिफ़ाफ़े हम दें तो ₹3,000 तक।',
      'ಲಕೋಟೆ ಸೇರಿಸಿ ₹3,500 ವರೆಗೆ. ನಾವೇ ಕೊಟ್ಟರೆ ₹3,000.',
    ],
    ['Have any envelopes?', 'आपके पास लिफ़ाफ़े हैं?', 'ನಿಮ್ಮ ಬಳಿ ಲಕೋಟೆ ಇದೆಯೇ?'],
    [
      'Yes, we can supply all 200 if you handle delivery.',
      'हाँ, आप डिलीवरी करें तो हम 200 दे सकते हैं।',
      'ಹೌದು, ನೀವು ತಲುಪಿಸಿದರೆ ನಾವು 200 ಲಕೋಟೆ ಕೊಡಬಹುದು.',
    ],
  ],
  [
    [
      'I need 120 cupcakes for the wedding by five today. Can you help?',
      'आज शाम पाँच बजे तक शादी के लिए 120 कपकेक चाहिए। हो जाएगा?',
      'ಇಂದು ಸಂಜೆ ಐದರೊಳಗೆ ಮದುವೆಗೆ 120 ಕಪ್‌ಕೇಕ್ ಬೇಕು. ಆಗುತ್ತದೆಯೇ?',
    ],
    ['When will guests eat?', 'मेहमान कब खाएँगे?', 'ಅತಿಥಿಗಳು ಯಾವಾಗ ತಿನ್ನುತ್ತಾರೆ?'],
    ['90 at five and the other 30 at six.', 'पाँच बजे 90 और छह बजे बाकी 30।', 'ಐದಕ್ಕೆ 90, ಆರಕ್ಕೆ ಉಳಿದ 30.'],
    ['Two pickups?', 'दो बार ले जा सकते हैं?', 'ಎರಡು ಬಾರಿ ಬರಬಹುದೇ?'],
    [
      'Yes, if the first guests get theirs at five.',
      'हाँ, पहले मेहमानों को पाँच बजे मिल जाने चाहिए।',
      'ಹೌದು, ಮೊದಲ ಅತಿಥಿಗಳಿಗೆ ಐದಕ್ಕೆ ಸಿಗಬೇಕು.',
    ],
    ['Can I reduce the order?', 'संख्या कम कर सकते हैं?', 'ಸಂಖ್ಯೆ ಕಡಿಮೆ ಮಾಡಬಹುದೇ?'],
    [
      'No, we need all 120 by six at the latest.',
      'नहीं, छह बजे तक सभी 120 चाहिए।',
      'ಇಲ್ಲ, ಆರರೊಳಗೆ ಎಲ್ಲಾ 120 ಬೇಕು.',
    ],
    ['Any other oven?', 'कोई और ओवन है?', 'ಬೇರೆ ಓವನ್ ಇದೆಯೇ?'],
    ['No, and please honour the earlier booking.', 'नहीं, और पहले की बुकिंग रखिए।', 'ಇಲ್ಲ, ಹಿಂದಿನ ಬುಕಿಂಗ್ ಉಳಿಸಿ.'],
  ],
]
const match = [
  [
    /both|side|join|front|back|face|dono|जोड़|तरफ|दोनों|ಎರಡೂ|ಜೋಡಿ/i,
    /keep|invite|invitat|strip|other|save|left|extra|print|else|remain|trim|spare|बचा|और|कार्ड|ಉಳಿಸ|ಆಮಂತ್ರಣ/i,
    /measur|size|dimension|length|width|long|नाप|माप|ಅಳತೆ/i,
    /handle|lining|अस्तर|ಹಿಡಿಕೆ/i,
  ],
  [
    /includ|scope|what|extra|चाहिए|ಏನೇನು/i,
    /collect|deliver|pickup|ले जा|ತೆಗೆದು/i,
    /price|budget|flex|higher|pay|बजट|ಬೆಲೆ|ಬಜೆಟ್/i,
    /envelop|supply|लिफ़ा|ಲಕೋಟೆ/i,
  ],
  [
    /eat|arriv|when|guest|time|serve|कब|समय|ಯಾವಾಗ/i,
    /split|two|pickup|collect|दो बार|ಎರಡು/i,
    /less|quantity|how many|reduc|कम|ಕಡಿಮೆ/i,
    /oven|book|ओवन|ಓವನ್/i,
  ],
]
export function customer(job, lang, scenario) {
  const l = Math.max(0, ['en', 'hi', 'kn'].indexOf(lang))
  const strings = lines[job].map((t) => t[l].replace('@', scenario.trim))
  if (scenario.strict && job === 2)
    for (let i of [2, 4, 6])
      strings[i] = [
        'I need all 120 together at five. No split pickups.',
        'सभी 120 पाँच बजे एक साथ चाहिए।',
        'ಎಲ್ಲಾ 120 ಐದು ಗಂಟೆಗೆ ಒಟ್ಟಿಗೆ ಬೇಕು.',
      ][l]
  return {
    opening: scenario.opening || strings[0],
    questions: [1, 3, 5, 7].map((i) => strings[i]),
    answer: (i) =>
      strings[i * 2 + 2] && i >= 0
        ? strings[i * 2 + 2]
        : [
            'Could you ask about the order another way? Try a question below.',
            'ऑर्डर के बारे में नीचे दिया गया सवाल चुनिए।',
            'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
          ][l],
    lookup: (q) => match[job].findIndex((r) => r.test(q)),
  }
}
