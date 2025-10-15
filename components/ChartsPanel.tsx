'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Prediction, SpeciesCount } from '@/lib/types';
import { SPECIES } from '@/lib/types';

interface ChartsPanelProps {
  predictions: Prediction[];
}

const speciesColors: Record<string, string> = {
  Scallop: '#3b82f6',
  Roundfish: '#10b981',
  Crab: '#f97316',
  Whelk: '#8b5cf6',
  Skate: '#ec4899',
  Flatfish: '#eab308',
  Eel: '#ef4444',
};

export function ChartsPanel({ predictions }: ChartsPanelProps) {
  // Calculate species counts
  const speciesCounts: SpeciesCount[] = SPECIES.map(species => {
    const count = predictions.filter(p => p.topClass === species).length;
    return {
      species,
      count,
      percentage: predictions.length > 0 ? (count / predictions.length) * 100 : 0,
    };
  }).sort((a, b) => b.count - a.count);

  const pieData = speciesCounts.map(item => ({
    name: item.species,
    value: item.count,
    color: speciesColors[item.species],
  }));

  const barData = speciesCounts.map(item => ({
    species: item.species,
    count: item.count,
  }));

  const totalImages = predictions.length;
  const averageConfidence = predictions.length > 0 
    ? predictions.reduce((sum, p) => sum + p.topProb, 0) / predictions.length 
    : 0;
  const averageProcessingTime = predictions.length > 0
    ? predictions.reduce((sum, p) => sum + p.runtimeMs, 0) / predictions.length
    : 0;

  if (predictions.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <p>No predictions available yet.</p>
            <p className="text-sm mt-1">Upload some images to see analytics.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{totalImages}</div>
            <p className="text-xs text-muted-foreground">Total Images</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{Math.round(averageConfidence * 100)}%</div>
            <p className="text-xs text-muted-foreground">Avg Confidence</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{Math.round(averageProcessingTime)}ms</div>
            <p className="text-xs text-muted-foreground">Avg Processing Time</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Species Composition Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Species Composition</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${value} images`, 'Count']}
                  labelFormatter={(label) => `Species: ${label}`}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {speciesCounts.slice(0, 6).map((item) => (
                <div key={item.species} className="flex items-center space-x-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: speciesColors[item.species] }}
                  />
                  <span className="flex-1 truncate">{item.species}</span>
                  <span className="font-medium">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Species Count Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Species Counts</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="species" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Detailed Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Species</th>
                  <th className="text-right py-2">Count</th>
                  <th className="text-right py-2">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {speciesCounts.map((item) => (
                  <tr key={item.species} className="border-b">
                    <td className="py-2 flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: speciesColors[item.species] }}
                      />
                      <span>{item.species}</span>
                    </td>
                    <td className="text-right py-2">{item.count}</td>
                    <td className="text-right py-2">{item.percentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
