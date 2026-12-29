// Quality Policy section in Urdu, typed from the client's poster
import './QualityPolicy.css'

// Main points of the policy
const points = [
  'بروقت اور تیز ترین سروس مہیا کرتے ہوئے اپنے گاہکوں کے ساتھ دیرینہ اور دیرپا تعلقات قائم کرنا۔',
  'اعلیٰ کوالٹی کے معیار میں عالمگیر شہرت حاصل کرنے اور اسے قائم رکھنے کا عزم',
  'اپنی مصنوعات کو نیا اور منفرد انداز دینے کی لگاتار کوشش',
  'تمام انتظامی امور میں شاندار کارکردگی',
  'انسانی حقوق اور ماحول کا احترام',
]

function QualityPolicy() {
  return (
    <section className="section section-light">
      {/* Urdu is read right to left */}
      <div className="container quality" lang="ur" dir="rtl">
        <h2>کوالٹی پالیسی</h2>
        <h3>ہماری کوالٹی پالیسی کا مطلب</h3>

        <ul>
          {points.map((point) => <li key={point}>{point}</li>)}
        </ul>

        <p className="quality-note">
          واٹر برڈ کے ملازمین، صارفین اور سروس فراہم کنندگان کے لئے تعلیم و تربیت ہماری
          پالیسی کا ایک لازمی جز ہے تاکہ ہم سب معیار کو اپنی مشترکہ ذمہ داری کے طور پر قبول
          کریں اور تمام امور کا بین الاقوامی معیار کے مطابق جائزہ لے کر اپنے آپ کو اس کے
          مطابق تیار کریں
        </p>

        <p><strong>منجانب: چوہدری رفاقت علی</strong></p>
      </div>
    </section>
  )
}

export default QualityPolicy