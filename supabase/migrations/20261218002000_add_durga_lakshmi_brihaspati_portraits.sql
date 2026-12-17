-- Add approved devotional portraits for Maa Durga, Maa Mahalakshmi, and Devguru Brihaspati Dev
-- Non-destructive, idempotent seed update matching existing darshan_images and deities schema.

UPDATE public.deities
SET primary_image = CASE slug
  WHEN 'durga' THEN '/assets/images/deities/durga/durga-portrait-01.webp'
  WHEN 'lakshmi' THEN '/assets/images/deities/lakshmi/lakshmi-portrait-01.webp'
  WHEN 'brihaspati' THEN '/assets/images/deities/brihaspati/brihaspati-portrait-01.webp'
  ELSE primary_image
END
WHERE slug IN ('durga', 'lakshmi', 'brihaspati')
  AND primary_image IS NULL;

INSERT INTO public.darshan_images (
  deity_id,
  image_path,
  image_title,
  alt_text,
  source_type,
  ownership_details,
  approval_status,
  is_active,
  festival_tag,
  sort_order
)
SELECT
  d.id,
  '/assets/images/deities/durga/durga-portrait-01.webp',
  'मंगलमय माँ दुर्गा (गर्भगृह दर्शन)',
  'माँ दुर्गा का भक्ति चित्र — लाल बनारसी साड़ी, स्वर्ण मुकुट, त्रिशूल, शंख एवं कमल सहित',
  'DainikMantra Custom Devotional Studio (Nano Banana)',
  'Original DainikMantra Custom Artwork License — Permitted for Web & Mobile',
  'APPROVED',
  true,
  NULL,
  1
FROM public.deities d
WHERE d.slug = 'durga'
  AND NOT EXISTS (
    SELECT 1 FROM public.darshan_images di WHERE di.image_path = '/assets/images/deities/durga/durga-portrait-01.webp'
  );

INSERT INTO public.darshan_images (
  deity_id,
  image_path,
  image_title,
  alt_text,
  source_type,
  ownership_details,
  approval_status,
  is_active,
  festival_tag,
  sort_order
)
SELECT
  d.id,
  '/assets/images/deities/lakshmi/lakshmi-portrait-01.webp',
  'कमलासना माँ महालक्ष्मी (प्रातः पद्म दर्शन)',
  'माँ महालक्ष्मी का भक्ति चित्र — गुलाबी कमल पर विराजमान, दो कमल एवं अभय-वरद मुद्रा सहित',
  'DainikMantra Custom Devotional Studio (Nano Banana)',
  'Original DainikMantra Custom Artwork License — Permitted for Web & Mobile',
  'APPROVED',
  true,
  NULL,
  1
FROM public.deities d
WHERE d.slug = 'lakshmi'
  AND NOT EXISTS (
    SELECT 1 FROM public.darshan_images di WHERE di.image_path = '/assets/images/deities/lakshmi/lakshmi-portrait-01.webp'
  );

INSERT INTO public.darshan_images (
  deity_id,
  image_path,
  image_title,
  alt_text,
  source_type,
  ownership_details,
  approval_status,
  is_active,
  festival_tag,
  sort_order
)
SELECT
  d.id,
  '/assets/images/deities/brihaspati/brihaspati-portrait-01.webp',
  'देवगुरु बृहस्पति देव (गुरुवार दर्शन)',
  'देवगुरु बृहस्पति देव का भक्ति चित्र — स्वर्ण मुकुट, पीताम्बर, अभय मुद्रा, शास्त्र एवं कमण्डलु सहित',
  'DainikMantra Custom Devotional Studio (Nano Banana)',
  'Original DainikMantra Custom Artwork License — Permitted for Web & Mobile',
  'APPROVED',
  true,
  NULL,
  1
FROM public.deities d
WHERE d.slug = 'brihaspati'
  AND NOT EXISTS (
    SELECT 1 FROM public.darshan_images di WHERE di.image_path = '/assets/images/deities/brihaspati/brihaspati-portrait-01.webp'
  );
