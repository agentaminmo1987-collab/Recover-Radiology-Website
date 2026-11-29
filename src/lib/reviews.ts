/**
 * Five-star Google reviews shown on the home page (owner's request, 29 Nov 2026).
 *
 * SOURCE. Copied word for word from the practice's Google Business Profile
 * (export of 28 Oct 2026, the set the owner approved for import). Spelling and
 * punctuation are the reviewer's own: under AHPRA a review must not be edited.
 *
 * WHICH ONES, AND WHY. AHPRA section 133 bans testimonials about CLINICAL
 * aspects of a regulated health service (outcomes, diagnosis, pain relief, a
 * practitioner's skill). Its own guidance says reviews about NON-clinical
 * aspects (friendliness, booking, wait times, the premises, billing) are not
 * testimonials. Every review here is about service only. A test in
 * e2e/smoke.spec.ts checks each one against CLINICAL_CLAIM below.
 *
 * Also left out: reviews naming people who have left, naming a doctor, calling
 * a sonographer a radiologist (common, and wrong), quoting the reviewer's own
 * name, or cut off mid-sentence.
 *
 * NOT SHOWN, deliberately: the Google score or review count (quoting a rating
 * is advertising with it, and the number goes stale), reviewer names (owner's call: initials only, read off
 * the public listing by review ID on 29 Nov 2026), and how long ago (the ages were captured on the
 * day of export and drift).
 */
export const googleReviews: readonly { id: string; initials: string; text: string }[] = [
  {
    id: "bU0yVnkxWVlWRRAB",
    initials: "ML",
    text: "Exceptional service!! I had a wonderful experience at Recover Radiology. The radiographer was so lovely, gentle, patient, and compassionate throughout my appointment. The front desk were very accommodating and welcoming with a smile. It’s nice to see that old fashion customer service still exists. 10/10. Thank you! ☺️",
  },
  {
    id: "R1ZLVjFOT2EwRRAB",
    initials: "MM",
    text: "Fantastic service from start to finish. Friendly, professional and efficient staff. Couldn’t fault the experience at all. Highly recommend Recover Radiology",
  },
  {
    id: "SE5WZFhjeU0zYxAB",
    initials: "JP",
    text: "Highly recommend! I was able to get an appointment next day and the service was bulk billed as per my doctor’s request. A lovely, modern clinic in a great location, and the staff were friendly, welcoming, and helpful. Thank you so much.",
  },
  {
    id: "blpWUVVOMU4xRRAB",
    initials: "KQ",
    text: "As a current medical imaging nurse I know how long the waiting period can be for certain scans. I was shocked that I was able to get my X-ray and US on the same day. The staff members were accomodating and professional. Definitely recommending this place to everyone I know. Thank you Recover Radiology.",
  },
  {
    id: "Rmd5V2poRlNVRRAB",
    initials: "NG",
    text: "So pleased my doctor referred me to this practice. The reception staff were lovely and efficient for the check-in. The Radiographer explained the process beautifully and was very kind and considerate. Well done all!",
  },
  {
    id: "V2htU1Vka1FuYxAB",
    initials: "SX",
    text: "Highly Recommended. Bulk Bill, Friendly Staff, Efficient. Went for the Bulk Billing, but the service beats others charging gaps. I arrived early, they fit me in and answered some questions I had, and more.  Wont go anywhere else if i have the choice.",
  },
  {
    id: "WGt0Um5CaWNHYxAB",
    initials: "DD",
    text: "It was a lovely experience attending my appointment today. Very friendly and helpful receptionists and sonographer. Thank you David for your kindness and explaining everything so that I could understand. Absolutely amazing.",
  },
  {
    id: "RzEwZW01RVVYYxAB",
    initials: "CJ",
    text: "Both front desk staff + sonographer were both kind and attentive. David took the time to explain everything thoroughly and answered any questions I had. Would highly recommend this clinic ☺️",
  },
  {
    id: "amQ0UzNkaGJXYxAB",
    initials: "CM",
    text: "Polite and professional staff. Clean and tidy clinic. Sonographers are very thorough and informative. Would definitely go back for any future scans.",
  },
  {
    id: "SGhTVVZsUmQzYxAB",
    initials: "S",
    text: "Able to book in quickly. Fast, friendly, great new clinic and bulk billed!",
  },
  {
    id: "RE5HUzJaVU1FRRAB",
    initials: "TH",
    text: "David was great for our son’s X ray today. Very professional and friendly.  We didn’t have an appointment and were in and out in 15 minutes. Bulk billed as well!",
  },
  {
    id: "REZQT1Zsck1sRRAB",
    initials: "EG",
    text: "I highly recommend recover radiology. I had an ultrasound with Laura and another one with David. They were both amazing and did a wonderful job. They are very professional and friendly. They made me feel comfortable and I knew I was in good hands the whole time. Receptionists are also friendly and helpful.",
  },
  {
    id: "SFJFVGpkSFJYYxAB",
    initials: "JM",
    text: "Ultrasound done. They went above and beyond and made me feel very comfortable. Beautiful clinic, very clean. The ladies at reception were really welcoming.",
  },
  {
    id: "a0pVZWxKTFNHYxAB",
    initials: "HP",
    text: "Highly recommend. The staff were friendly and welcoming and the place looks beautiful. I was able to get in within 2 days as oppose to 4 weeks elsewhere and it was bulk billed. If you need a scan I highly recommend using Recovery Radiology.",
  },
  {
    id: "amh4YTFSSlMyYxAB",
    initials: "D",
    text: "Had such a fantastic experience. Fast service, got a same day experience and the staff were super polite and the space was amazing.",
  },
  {
    id: "WEJLUW01cVdIYxAB",
    initials: "AB",
    text: "Easy to book and an efficient and friendly team. The new space is clean and bright and creates a welcoming atmosphere. And easy to find a carpark. Highly recommended.",
  },
  {
    id: "V3g1ZGs1V04zYxAB",
    initials: "JB",
    text: "Great experience and the people made me feel really comfortable. Got a booking same day instead of a 6 week wait elsewhere",
  },
  {
    id: "Mmd0Y1docWNIYxAB",
    initials: "MJ",
    text: "Bulk billing was a bonus!! I managed to obtain an appointment on the same day for my son as well as an appointment for myself within a couple of days. Friendly receptionists, modern and inviting waiting room as well as friendly and very professional sonographer who performed my ultrasound.. Highly recommended! 🌟🌟🌟🌟🌟",
  },
];

/** Words that would make a review a clinical testimonial. Kept in sync with the test. */
export const CLINICAL_CLAIM =
  /pain (is )?(gone|relief|free)|relie|cured|diagnos|accurate|found (the|my)|injection (worked|helped)|results? (were|was)|better now|healed|saved my|miracle|best (radiolog|doctor)|specialist|expert|cortisone|picked up|detected/i;
