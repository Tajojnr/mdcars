import VehicleForm from "@/components/forms/VehicleForm";

export default function NewVehiclePage() {
  return (
    <div>
      <p className="text-xs tracking-[0.35em] text-red">INVENTORY</p>
      <h1 className="mb-10 font-display text-5xl tracking-wide">ADD VEHICLE</h1>
      <VehicleForm />
    </div>
  );
}
