'use client';

import { Button } from '@/components/ui/button';
import { Download, FileText, Database } from 'lucide-react';
import { Prediction } from '@/lib/types';

interface ExportButtonsProps {
  predictions: Prediction[];
  surveyName: string;
}

export function ExportButtons({ predictions, surveyName }: ExportButtonsProps) {
  const exportToCSV = () => {
    if (predictions.length === 0) return;

    const headers = [
      'Image ID',
      'Species',
      'Confidence',
      'Processing Time (ms)',
      'Model',
      'All Probabilities'
    ];

    const rows = predictions.map(pred => [
      pred.imageId,
      pred.topClass,
      (pred.topProb * 100).toFixed(2) + '%',
      pred.runtimeMs.toString(),
      pred.model,
      Object.entries(pred.probs)
        .map(([species, prob]) => `${species}:${(prob * 100).toFixed(1)}%`)
        .join(', ')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    downloadFile(csvContent, `${surveyName}-predictions.csv`, 'text/csv');
  };

  const exportToJSON = () => {
    const jsonData = {
      surveyName,
      exportDate: new Date().toISOString(),
      totalImages: predictions.length,
      predictions: predictions.map(pred => ({
        imageId: pred.imageId,
        classification: {
          species: pred.topClass,
          confidence: pred.topProb,
          processingTimeMs: pred.runtimeMs,
          model: pred.model,
        },
        probabilities: pred.probs,
        timestamp: pred.updatedAt.toISOString(),
      }))
    };

    const jsonContent = JSON.stringify(jsonData, null, 2);
    downloadFile(jsonContent, `${surveyName}-predictions.json`, 'application/json');
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (predictions.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-4">
        <p>No predictions to export yet.</p>
        <p className="text-sm">Upload and process some images first.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button 
        onClick={exportToCSV}
        variant="outline"
        className="flex items-center space-x-2"
      >
        <FileText className="h-4 w-4" />
        <span>Export CSV</span>
        <Download className="h-4 w-4" />
      </Button>
      
      <Button 
        onClick={exportToJSON}
        variant="outline"
        className="flex items-center space-x-2"
      >
        <Database className="h-4 w-4" />
        <span>Export JSON</span>
        <Download className="h-4 w-4" />
      </Button>
      
      <div className="text-sm text-muted-foreground flex items-center">
        {predictions.length} prediction{predictions.length !== 1 ? 's' : ''} ready
      </div>
    </div>
  );
}
