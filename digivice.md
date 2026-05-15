# 👾 Digivice Web PWA Project Summary

## 📱 UI/UX Design: "Adventure 25th Color Evolution"
- **Hardware Shell:** ทรง Classic Adventure (กว้างกว่าสูง) สีขาวมุก Glossy พร้อมปีกมือจับด้านข้าง
- **Antenna:** เสาอากาศสีดำที่มุมซ้ายบนเพื่อความสมจริง
- **Screen:** หน้าจอสี Vibrant LCD (Gradient พื้นหลังท้องฟ้าและทุ่งหญ้า)
- **Buttons:** ปุ่ม A, B, C แบบ Tactile Rubber พร้อมป้ายกำกับสมมาตร (ATTACK, WALK, MENU)
- **Layout:** จัดวางกึ่งกลางหน้าจอ 100% สมดุลซ้าย-ขวา

## ⚔️ Combat & Growth Overhaul 2.0 (Phase 41 Update)
- **Deterministic Battle Engine:** แยกตรรกะการคำนวณการต่อสู้ออกมาเป็น Engine อิสระ (`battleEngine.ts`) คำนวณผลลัพธ์แบบ Deterministic ก่อนเล่นภาพจำลอง
- **Cinematic Battle Playback:** หน้าจอต่อสู้จะเล่น "ภาพจำลอง" การสู้กันทีละรอบ (Round-by-round) พร้อมแสดงดาเมจ, สถานะผิดปกติ, และความสามารถพิเศษประจำสาย
- **Three Evolutionary Paths:** 
    - **Physical Path (Power):** เน้น HP และ ATK สูง (Agumon Line)
    - **Magic Path (Status):** ATK สูงที่สุดพร้อมโบนัส Perfect Hit x2.6 และโอกาสติด Burn (Renamon Line)
    - **Defense Path (Tank):** DEF สูงพร้อมความสามารถสะท้อนดาเมจ (Reflect) 10% (Hagurumon Line)
- **Linear EXP Scaling:** ปรับความต้องการ EXP เป็นแบบเส้นตรง `60 + (Level * 40)` เพื่อการเติบโตที่สม่ำเสมอและไม่น่าเบื่อ
- **Simplified Evolution Gates:** ตัดเงื่อนไขจำนวนครั้งที่สู้ (reqBattles) ออก เหลือเพียง **Level** และ **Win Rate (%)** (40%, 55%, 70%) เท่านั้น
- **Punishment System:** เพิ่มระบบ **Devolution** หากแพ้ติดต่อกัน 3 ครั้ง จะถูกลดร่างวิวัฒนาการลง 1 ขั้นทันที
- **Standardized Stats:** บังคับใช้สูตร HP/ATK สากลตาม Stage และ Path เพื่อป้องกัน Stat Bloat ในช่วงท้ายเกม

## ✨ Champion & Mega High-Res Overhaul (Phase 38 Update)
- **Extreme Resolution:** ยกระดับความละเอียด Stage 4 (Champion) เป็น 32x32 และ Stage 5 (Mega) เป็น 40x40 พิกเซล
- **Detailed Designs:**
    - **Physical Path:** Greymon -> WarGreymon
    - **Magic Path:** Kyubimon -> Sakuyamon
    - **Defense Path:** Guardromon -> Machinedramon
- **Stat Refinement:** ปรับจูนค่า HP Bonus และ Atk Multiplier ให้สอดคล้องกับรูปลักษณ์ที่ทรงพลังยิ่งขึ้น

## 🎨 High-Res Dynamic Pixel Engine (Phase 36 Update)
- **Universal Grid Support:** รองรับ Matrix ทุกขนาดตั้งแต่ 16x16 จนถึง 40x40 แบบไดนามิก
- **Flush Grid Rendering:** ใช้ CSS Grid (`minmax(0, 1fr)`) และ `gap-0` เพื่อเม็ดสีที่เรียงชิดติดกันไร้รอยต่อ
- **Performance Optimization:** ใช้ `useMemo` ลดภาระการเรนเดอร์ 1,600+ Divs ในทุกๆ อนิเมชั่นเฟรม
- **Normalize Scaling:** ทุกร่างจะมีขนาดพื้นที่เท่ากัน (140px) ทำให้ร่าง Mega ดูคมชัดและมีรายละเอียดสูง (High-Res) กว่าร่าง Baby

## 🗺️ Area Progression & Endless Mode (Phase 21 Update)
- **5 Progressive Areas:** แบ่งเป็น 5 พื้นที่ (Forest, Ruins, Desert, City, Ocean) พร้อมบอสประจำพื้นที่ (Ogremon ถึง Piedmon)
- **Endless Loop:** เมื่อเคลียร์ด่าน 5 เกมจะเข้าสู่โหมด Endless ทันที โดยมีตัวนับ **LOOP** เพิ่มขึ้นและ EXP เพิ่มขึ้น 10% ต่อรอบ
- **Distance System:** ระบบเดินเท้า (Meters) พร้อมระบบ Encounter Rate ที่แปรผันตามระยะทาง (Safe/Danger Zone)

## 🧠 Discipline & Care Simulation (Phase 17 Update)
- **Vitamin Stacking Risk:** การใช้วิตามินต่อเนื่องเพิ่มความเสี่ยง "Sickness" (Stat -50%) แต่ให้บัฟ ATK ที่สูงขึ้น
- **Capped Offline Decay:** ความหิวลดลงสูงสุดไม่เกิน 50% เมื่อไม่ได้เข้าเกมนานๆ เพื่อรักษาแรงจูงใจในการเล่น
- **Discipline & SCOLD:** ระบบดุ (💢) เพื่อจัดการพฤติกรรมดื้อรั้นและเพิ่มค่าความเชื่อฟัง
- **Hygiene (Poop):** ระบบขับถ่ายที่ส่งผลต่ออารมณ์และโอกาสในการเจ็บป่วยหากปล่อยไว้ไม่ทำความสะอาด

## 🛠 Technical Stack
- **Frontend:** React + TypeScript
- **Styling:** Tailwind CSS v4 + PostCSS
- **State:** Zustand (Persistence save data)
- **Animation:** Framer Motion + CSS Keyframes
- **Icons:** Lucide React

## 🚀 Deployment Status
- **Current Mode:** Static Serving via Python (Port 5173)
- **Stability:** รองรับการเข้าถึงผ่าน IP วงแลน และระบบ PWA ที่สามารถติดตั้งได้บนมือถือ
