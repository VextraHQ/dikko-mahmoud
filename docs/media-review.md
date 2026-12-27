# Media replacement gate

## Before converting source images to WebP

**Reminder requested by the user on 3 November: replace the temporary images
first, then convert the chosen final sources to WebP.** Conversion is not approval.

On 25 December the user asked to convert the seven PNGs in `public/images/hero/`
and `public/images/firm/` early. They are still temporary images. The PNG originals
are in Git history before that change.

- [ ] Replace the stock boardroom shared by The Firm and Selected matters
      (`public/images/firm/panelled-boardroom.webp`) with the firm's own photograph. It
      replaced the generated office picture on 27 December 2026.
- [ ] Audit the remaining provisional images and portraits across Home, Firm,
      People and Practice areas against the firm's approved asset list.
- [ ] Confirm usage rights, publication approval, useful alt text and desktop/mobile crops.
- [ ] Keep original files; generate WebP derivatives only from the selected final sources.
- [ ] Update content references and check responsive crops, fallbacks and loading again.

No replacement images have been commissioned by this checklist. It is a workflow reminder, not a scheduled notification or launch approval.

## Stock photographs chosen on 27 December 2026

The firm asked for stock pictures that match each subject until it supplies its own.
All are real photographs. All but one are from Unsplash, free under the
[Unsplash licence](https://unsplash.com/license). None shows the firm, its people, its
offices or its clients, so alt text and captions must never say so.

Give a replacement picture a new file name, or saved copies of the old one can still
appear. A picture uploaded in the CMS replaces the stock one. Without one, the page keeps the
stock picture. In code, the paths are in `content/practice-index.ts`, `content/firm.ts`,
`content/contact-page.ts` and `content/faqs.ts`.

| File in `public/images/`                                   | Photographer                  | Photo                                                  |
| ---------------------------------------------------------- | ----------------------------- | ------------------------------------------------------ |
| practices/hero.webp                                        | Mathew Schwartz               | [onOdABjwC0M](https://unsplash.com/photos/onOdABjwC0M) |
| practices/corporate-commercial-advisory.webp               | Christina @ wocintechchat.com | [HocFQHhGjDE](https://unsplash.com/photos/HocFQHhGjDE) |
| practices/corporate-governance-compliance-secretarial.webp | Joakim Honkasalo              | [DurC25GdOvk](https://unsplash.com/photos/DurC25GdOvk) |
| practices/mergers-acquisitions-due-diligence.webp          | Sofia Brunengo                | [fHuwkIuBdyY](https://unsplash.com/photos/fHuwkIuBdyY) |
| practices/projects-joint-ventures-finance.webp             | Red Shuheart                  | [ujKaci_5WwI](https://unsplash.com/photos/ujKaci_5WwI) |
| practices/litigation-dispute-resolution.webp               | Michael D Beckwith            | [rLIZ_8LUKtY](https://unsplash.com/photos/rLIZ_8LUKtY) |
| practices/energy-oil-gas.webp                              | J.f Manzanero                 | [3J2FB7BItdA](https://unsplash.com/photos/3J2FB7BItdA) |
| practices/intellectual-property-technology.webp            | Vishnu Mohanan                | [pfR18JNEMv8](https://unsplash.com/photos/pfR18JNEMv8) |
| practices/real-estate-asset-protection.webp                | Ricardo Gomez Angel           | [iYQT6PNToYo](https://unsplash.com/photos/iYQT6PNToYo) |
| practices/government-policy-advisory.webp                  | David Rotimi                  | [LxENUKJXh_k](https://unsplash.com/photos/LxENUKJXh_k) |
| firm/meeting-room.webp                                     | S O C I A L . C U T           | [1RT4txDDAbM](https://unsplash.com/photos/1RT4txDDAbM) |
| home/dispute-resolution.webp                               | Sasun Bughdaryan              | [zbQ5UaREHx4](https://unsplash.com/photos/zbQ5UaREHx4) |
| home/corporate-secretarial.webp                            | Cytonn Photography            | [GJao3ZTX9gU](https://unsplash.com/photos/GJao3ZTX9gU) |
| home/capital-markets-commercial.webp                       | Jan Weber                     | [yVbPfo7jtMA](https://unsplash.com/photos/yVbPfo7jtMA) |
| home/energy-natural-resources.webp                         | Casey Horner                  | [GWA6uxWSNaQ](https://unsplash.com/photos/GWA6uxWSNaQ) |
| home/policy-government-advisory.webp                       | MChe Lee                      | [cLnL1iwQqnw](https://unsplash.com/photos/cLnL1iwQqnw) |
| firm/panelled-boardroom.webp                               | Caique Goulart (São Paulo)    | [-uFOwkmWMDY](https://unsplash.com/photos/-uFOwkmWMDY) |
| contact/hero.webp                                          | The Yardcoworking             | [P1vIMEmJDik](https://unsplash.com/photos/P1vIMEmJDik) |
| firm/abuja.webp                                            | Sage David (Abuja)            | [kaoZ0baYTXY](https://unsplash.com/photos/kaoZ0baYTXY) |
| journey/2001.webp                                          | Tingey Injury Law Firm        | [yCdPU73kGSc](https://unsplash.com/photos/yCdPU73kGSc) |
| journey/2016.webp                                          | engin akyurt                  | [RUpVtwBHdVs](https://unsplash.com/photos/RUpVtwBHdVs) |
| journey/2021.webp                                          | Ninthgrid (Lagos)             | [AekHsx1SxXQ](https://unsplash.com/photos/AekHsx1SxXQ) |
| journey/today.webp                                         | Macdavis Johnson (Abuja)      | [hzx5kpvmgco](https://unsplash.com/photos/hzx5kpvmgco) |
| faqs/law-reports.webp                                      | Aleix Ventayol                | [yPoM-wmzKMM](https://unsplash.com/photos/yPoM-wmzKMM) |
| faqs/bound-volumes.webp                                    | Rafael Garcin                 | [Tco9YoJgeDo](https://unsplash.com/photos/Tco9YoJgeDo) |
| faqs/pen-and-notebook.webp                                 | Omar Al-Ghosson               | [3yB3Tjf1d5c](https://unsplash.com/photos/3yB3Tjf1d5c) |

`journey/1993.webp` is the exception: "A moody photo of gidan ado bayero" by Hidden lens,
from [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:Redirect/page/162240205),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It was changed to black and white
with a blue tone. The licence needs a visible credit, so keep it in the picture's caption.

The Home hero and presence photographs replace the generated pictures from the design file,
with Hassan's approval on 27 December 2026. A place is named in a caption only where the
photographer recorded it.
