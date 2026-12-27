
export const metadata = {
  title: 'About Us | SLEEK - SNP International',
  description:
    'Discover SLEEK by SNP International, your destination for sports, fitness and active lifestyle products.',
};

export default function About() {
  return (
    <main className="wrap section">

      <section style={{
        background: 'linear-gradient(120deg,#101827,#263b59)',
        color: 'white',
        padding: '65px 30px',
        borderRadius: 20,
        textAlign: 'center',
        marginBottom: 45
      }}>
        <div style={{
          color: '#f9a8d4',
          letterSpacing: 3,
          fontWeight: 700
        }}>
          SNP INTERNATIONAL PRESENTS
        </div>

        <h1 style={{
          fontSize: 'clamp(38px,6vw,65px)',
          fontWeight: 900,
          margin: '18px 0'
        }}>
          ABOUT SLEEK
        </h1>

        <p style={{
          maxWidth: 650,
          margin: 'auto',
          lineHeight: 1.8,
          color: '#e2e8f0',
          fontSize: 17
        }}>
          Move Better. Play Better. Live Better.
          Your journey towards an active lifestyle starts here.
        </p>
      </section>

      <section style={{
        maxWidth: 850,
        margin: 'auto',
        textAlign: 'center',
        padding: '20px 10px 45px'
      }}>
        <div className="eyebrow">WHO WE ARE</div>

        <h2 style={{
          fontSize: 32,
          fontWeight: 800,
          margin: '15px 0'
        }}>
          Welcome to SLEEK
        </h2>

        <p style={{
          lineHeight: 1.9,
          color: '#64748b',
          fontSize: 16
        }}>
          SLEEK is a sports and fitness brand by SNP International,
          dedicated to making an active and healthy lifestyle
          accessible to everyone. From cricket essentials to fitness
          equipment and workout accessories, we bring together
          practical products designed to support your everyday
          performance and passion for fitness.
        </p>
      </section>

      <section className="grid-products" style={{
        gap: 20,
        margin: '25px 0 50px'
      }}>
        <div className="panel" style={{ padding: 25 }}>
          <div style={{ fontSize: 35 }}>🎯</div>
          <h2 style={{ fontSize: 23, fontWeight: 800 }}>
            Our Mission
          </h2>
          <p style={{ color: '#64748b', lineHeight: 1.8 }}>
            To make everyday movement more accessible with
            practical, reliable and quality sports and fitness products.
          </p>
        </div>

        <div className="panel" style={{ padding: 25 }}>
          <div style={{ fontSize: 35 }}>🚀</div>
          <h2 style={{ fontSize: 23, fontWeight: 800 }}>
            Our Vision
          </h2>
          <p style={{ color: '#64748b', lineHeight: 1.8 }}>
            To inspire people of all fitness levels to stay active,
            confident and motivated every day.
          </p>
        </div>

        <div className="panel" style={{ padding: 25 }}>
          <div style={{ fontSize: 35 }}>⭐</div>
          <h2 style={{ fontSize: 23, fontWeight: 800 }}>
            Our Commitment
          </h2>
          <p style={{ color: '#64748b', lineHeight: 1.8 }}>
            We focus on quality, durability, comfort, performance
            and customer satisfaction.
          </p>
        </div>
      </section>

      <section style={{
        background: '#f8fafc',
        borderRadius: 18,
        padding: '40px 25px',
        textAlign: 'center',
        marginBottom: 35
      }}>
        <h2 style={{ fontSize: 30, fontWeight: 900 }}>
          Why Choose SLEEK?
        </h2>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 25,
          marginTop: 30
        }}>
          {[
            'Quality-Focused Products',
            'Sports & Fitness Essentials',
            'Everyday Performance',
            'Customer Satisfaction'
          ].map((item) => (
            <div key={item} style={{
              background: 'white',
              padding: '17px 22px',
              borderRadius: 12,
              fontWeight: 700,
              boxShadow: '0 3px 12px #00000008'
            }}>
              ✓ {item}
            </div>
          ))}
        </div>
      </section>

      <section style={{
        textAlign: 'center',
        padding: '30px 10px'
      }}>
        <h2 style={{
          fontSize: 32,
          fontWeight: 900
        }}>
          SLEEK – Play Strong. Live Active.
        </h2>

        <p style={{
          color: '#64748b',
          marginTop: 12,
          lineHeight: 1.8
        }}>
          Thank you for being a part of our journey.
          Let's make every move count!
        </p>
      </section>

    </main>
  );
}
