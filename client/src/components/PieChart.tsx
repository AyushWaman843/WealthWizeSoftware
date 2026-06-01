import { useMemo } from 'react';

interface PieChartProps {
  data: Array<{ label: string; value: number; color: string }>;
  title: string;
  width?: number;
  height?: number;
}

export default function PieChart({ data, title, width = 350, height = 350 }: PieChartProps) {
  const total = useMemo(() => data.reduce((sum, item) => sum + item.value, 0), [data]);
  
  const slices = useMemo(() => {
    let currentAngle = -90; // Start at top
    return data.map(item => {
      const percentage = total > 0 ? (item.value / total) : 0;
      const angle = percentage * 360;
      const slice = {
        ...item,
        percentage,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
      };
      currentAngle += angle;
      return slice;
    });
  }, [data, total]);

  const radius = Math.min(width, height) / 2 - 60; // More padding for external labels
  const centerX = width / 2;
  const centerY = height / 2;

  const createArc = (startAngle: number, endAngle: number) => {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      `M ${centerX} ${centerY}`,
      `L ${start.x} ${start.y}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
      'Z',
    ].join(' ');
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  const formatINR = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  if (total === 0) {
    return (
      <div style={{ width, padding: 20, backgroundColor: '#fff', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', marginBottom: 16, textAlign: 'center' }}>
          {title}
        </h3>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: 200,
          color: '#94a3b8',
          fontSize: 14
        }}>
          No asset data available
        </div>
      </div>
    );
  }

  return (
    <div style={{ width, padding: 20, backgroundColor: '#fff', borderRadius: 8, border: '1px solid #e2e8f0' }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', marginBottom: 16, textAlign: 'center' }}>
        {title}
      </h3>
      
      <svg width={width} height={height} style={{ display: 'block' }}>
        {slices.map((slice, index) => {
          if (slice.value === 0) return null;
          
          // Handle full circle or near-full circle case
          const isFullCircle = slice.percentage >= 0.999;
          
          // Calculate label position (middle of the slice)
          const midAngle = (slice.startAngle + slice.endAngle) / 2;
          const labelRadius = radius * 0.7;
          const labelPos = polarToCartesian(centerX, centerY, labelRadius, midAngle);
          
          return (
            <g key={index}>
              {isFullCircle ? (
                <>
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={radius}
                    fill={slice.color}
                    stroke="#fff"
                    strokeWidth={2}
                    style={{ cursor: 'pointer' }}
                  >
                    <title>{`${slice.label}: ${formatINR(slice.value)} (${formatPercent(slice.percentage)})`}</title>
                  </circle>
                  <text
                    x={centerX}
                    y={centerY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {slice.label}
                  </text>
                  <text
                    x={centerX}
                    y={centerY + 14}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize="10"
                  >
                    {formatPercent(slice.percentage)}
                  </text>
                </>
              ) : (
                <>
                  <path
                    d={createArc(slice.startAngle, slice.endAngle)}
                    fill={slice.color}
                    stroke="#fff"
                    strokeWidth={2}
                    style={{ cursor: 'pointer' }}
                  >
                    <title>{`${slice.label}: ${formatINR(slice.value)} (${formatPercent(slice.percentage)})`}</title>
                  </path>
                  {slice.percentage > 0.08 ? (
                    // Large slices: show labels inside
                    <>
                      <text
                        x={labelPos.x}
                        y={labelPos.y - 6}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#fff"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {slice.label}
                      </text>
                      <text
                        x={labelPos.x}
                        y={labelPos.y + 6}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#fff"
                        fontSize="9"
                      >
                        {formatPercent(slice.percentage)}
                      </text>
                    </>
                  ) : slice.percentage > 0.02 && (
                    // Small slices: show labels outside
                    (() => {
                      const outerRadius = radius + 25;
                      const outerLabelPos = polarToCartesian(centerX, centerY, outerRadius, midAngle);
                      const lineEndPos = polarToCartesian(centerX, centerY, radius + 8, midAngle);
                      
                      // Determine text anchor based on position
                      const textAnchor = outerLabelPos.x > centerX ? 'start' : 'end';
                      
                      return (
                        <>
                          {/* Leader line */}
                          <line
                            x1={labelPos.x}
                            y1={labelPos.y}
                            x2={lineEndPos.x}
                            y2={lineEndPos.y}
                            stroke="#666"
                            strokeWidth="1"
                          />
                          <line
                            x1={lineEndPos.x}
                            y1={lineEndPos.y}
                            x2={outerLabelPos.x}
                            y2={outerLabelPos.y}
                            stroke="#666"
                            strokeWidth="1"
                          />
                          {/* Label text */}
                          <text
                            x={outerLabelPos.x}
                            y={outerLabelPos.y - 6}
                            textAnchor={textAnchor}
                            dominantBaseline="middle"
                            fill="#374151"
                            fontSize="10"
                            fontWeight="600"
                          >
                            {slice.label}
                          </text>
                          <text
                            x={outerLabelPos.x}
                            y={outerLabelPos.y + 6}
                            textAnchor={textAnchor}
                            dominantBaseline="middle"
                            fill="#6b7280"
                            fontSize="9"
                          >
                            {formatPercent(slice.percentage)}
                          </text>
                        </>
                      );
                    })()
                  )}
                </>
              )}
            </g>
          );
        })}
      </svg>

      <div style={{ marginTop: 16 }}>
        {slices.map((slice, index) => (
          slice.value > 0 && (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 16, height: 16, borderRadius: 3, backgroundColor: slice.color }} />
              <span style={{ fontSize: 12, color: '#475569', flex: 1 }}>{slice.label}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>
                {formatINR(slice.value)}
              </span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>
                {formatPercent(slice.percentage)}
              </span>
            </div>
          )
        ))}
      </div>
    </div>
  );
}
