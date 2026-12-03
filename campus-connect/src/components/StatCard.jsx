import TiltCard from './TiltCard';

export default function StatCard({ label, value }) {
  return (
    <TiltCard maxTilt={5} scale={1.01}>
      <div className='stat'>
        <h2>{value}</h2>
        <p>{label}</p>
      </div>
    </TiltCard>
  );
}
