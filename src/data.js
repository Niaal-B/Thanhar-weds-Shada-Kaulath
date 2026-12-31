// All the wording and details for the invitation live in this file.
export const data = {
  bismi: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  bismiMeaning: 'In the name of Allah,\nthe Most Gracious, the Most Merciful',

  bride: 'Shada Kaulath',
  brideParents: 'D/o. Iqbal M.P & Shahina S',
  groom: 'Mohammed Thanhar',
  groomParents: 'S/o. Noushad P.K & Subaida C.K.T',

  start: '2027-01-17T10:30:00+05:30',
  end: '2027-01-17T15:00:00+05:30',
  dateLabel: '17 . 01 . 2027',
  dateLong: 'January 17, 2027',
  hijri: '9 Sha’ban 1448 AH',

  // Background song from YouTube, played once the envelope is opened. Empty youtubeId = no music.
  music: { youtubeId: 'yswHkiAcITI', startSeconds: 24 },

  message: 'Your presence and prayers would mean the world to us as we celebrate our wedding.',
  closing: 'Your presence will make our joy complete',

  venue: {
    name: 'Wasava Cliff House',
    address: 'Near Baby Beach',
    city: 'Kannur',
    mapQuery: 'Wasava Cliff House, Burnacherry, Kannur, Kerala 670013',
    link: 'https://maps.app.goo.gl/TQv2n8PJFaYTwAXJA',
  },

  // Designer credit at the very bottom, switched off for now. Put 'niaal._' here to show it.
  instagram: 'niaal._',

  // [time, title, text]
  schedule: [
    ['10:30 AM', 'Nikah', ''],
    ['Till 3:00 PM', 'Reception', ''],
  ],

  // Optional. Each of these stays hidden on the page until it is filled in.
  story: [], // [date, title, text]
  faq: [], // [question, answer]
  whatsapp: '', // turns on the RSVP form. Country code + number, digits only
  rsvpBy: '',
  email: '',
}
