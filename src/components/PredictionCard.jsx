export default function PredictionCard({ result }) {
    if (!result) return null;

    return (
        <div className="p-4 border rounded mt-4">
            <p><b>Prediction:</b> {result.prediction}</p>
            <p><b>Confidence:</b> {result.confidence}%</p>
        </div>
    );
}