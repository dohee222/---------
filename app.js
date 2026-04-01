const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ─── Data utilities ──────────────────────────────────────────────────────────
const partyInfo = (key) => PARTIES[key] || PARTIES.IND;
const fmt = (n) => Math.round(n).toLocaleString('ko-KR');
const getLeadingParty = (candidates) => {
  const leader = candidates.reduce((a, b) => a.votePct > b.votePct ? a : b);
  return leader.party;
};

// ─── DonutChart ──────────────────────────────────────────────────────────────
function DonutChart({ candidates, size }) {
  size = size || 180;
  const cx = size / 2, cy = size / 2, R = 72, r = 45;
  let angle = -90;
  return React.createElement('svg', {
    width: size, height: size,
    viewBox: '0 0 ' + size + ' ' + size,
    style: { display: 'block' }
  },
    candidates.map(function(cand) {
      const sweep = (cand.votePct / 100) * 360;
      const startAngle = angle;
      const endAngle = angle + sweep;
      angle = endAngle;
      const x1 = cx + R * Math.cos(startAngle * Math.PI / 180);
      const y1 = cy + R * Math.sin(startAngle * Math.PI / 180);
      const x2 = cx + R * Math.cos(endAngle * Math.PI / 180);
      const y2 = cy + R * Math.sin(endAngle * Math.PI / 180);
      const xi1 = cx + r * Math.cos(startAngle * Math.PI / 180);
      const yi1 = cy + r * Math.sin(startAngle * Math.PI / 180);
      const xi2 = cx + r * Math.cos(endAngle * Math.PI / 180);
      const yi2 = cy + r * Math.sin(endAngle * Math.PI / 180);
      const large = sweep > 180 ? 1 : 0;
      const d = 'M ' + x1 + ' ' + y1 +
        ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 +
        ' L ' + xi2 + ' ' + yi2 +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 0 ' + xi1 + ' ' + yi1 + ' Z';
      return React.createElement('path', {
        key: cand.no,
        d: d,
        fill: partyInfo(cand.party).color,
        opacity: 0.9
      });
    }),
    React.createElement('circle', { cx: cx, cy: cy, r: r - 2, fill: '#1a2236' })
  );
}

// ─── LiveBanner ──────────────────────────────────────────────────────────────
function LiveBanner({ countingPct, lastUpdate }) {
  const [time, setTime] = useState(new Date());
  useEffect(function() {
    const t = setInterval(function() { setTime(new Date()); }, 1000);
    return function() { clearInterval(t); };
  }, []);
  const pad = function(n) { return String(n).padStart(2, '0'); };
  const timeStr = pad(time.getHours()) + ':' + pad(time.getMinutes()) + ':' + pad(time.getSeconds());

  return React.createElement('div', { className: 'live-banner' },
    React.createElement('div', { className: 'live-banner-inner' },
      React.createElement('div', { className: 'live-status' },
        React.createElement('div', { className: 'live-pulse' }),
        '개표 진행 중'
      ),
      React.createElement('div', { className: 'counting-block' },
        React.createElement('span', { className: 'counting-label' }, '전국 개표율'),
        React.createElement('div', { className: 'counting-bar-wrap' },
          React.createElement('div', {
            className: 'counting-bar-fill',
            style: { width: Math.min(countingPct, 99.9) + '%' }
          })
        ),
        React.createElement('span', { className: 'counting-pct' }, countingPct.toFixed(1) + '%')
      ),
      React.createElement('div', { className: 'banner-item' },
        '최종 업데이트',
        React.createElement('span', { className: 'banner-val' }, timeStr)
      ),
      React.createElement('div', { className: 'banner-item' },
        '전국 투표율',
        React.createElement('span', { className: 'banner-val' }, '52.3%')
      )
    )
  );
}

// ─── SearchBar ───────────────────────────────────────────────────────────────
function SearchBar({ onSelectRegion }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const results = useMemo(function() {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    const out = [];
    REGIONS.forEach(function(r) {
      if (r.name.includes(q) || r.fullName.includes(q)) {
        out.push({ type: 'region', id: r.id, name: r.fullName, sub: '지역' });
      }
      r.candidates.forEach(function(c) {
        if (c.name.includes(q)) {
          out.push({ type: 'candidate', id: r.id, name: c.name, sub: r.name + ' · ' + partyInfo(c.party).name });
        }
      });
    });
    return out.slice(0, 8);
  }, [query]);

  useEffect(function() {
    function handler(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return function() { document.removeEventListener('mousedown', handler); };
  }, []);

  function handleSelect(item) {
    onSelectRegion(item.id);
    setQuery('');
    setOpen(false);
  }

  return React.createElement('div', { className: 'search-wrap', ref: wrapRef },
    React.createElement('input', {
      className: 'search-input',
      type: 'text',
      placeholder: '지역 또는 후보자 검색...',
      value: query,
      onChange: function(e) { setQuery(e.target.value); setOpen(true); },
      onFocus: function() { setOpen(true); }
    }),
    query && React.createElement('button', {
      className: 'search-clear',
      onClick: function() { setQuery(''); setOpen(false); }
    }, '×'),
    React.createElement('span', { className: 'search-icon' }, '🔍'),
    open && results.length > 0 && React.createElement('div', { className: 'search-dropdown' },
      results.map(function(item, i) {
        return React.createElement('div', {
          key: i,
          className: 'search-result-item',
          onMouseDown: function(e) { e.preventDefault(); handleSelect(item); }
        },
          React.createElement('span', { className: 'search-result-tag' }, item.type === 'region' ? '지역' : '후보'),
          React.createElement('span', { className: 'search-result-name' }, item.name),
          React.createElement('span', { className: 'search-result-sub' }, item.sub)
        );
      })
    )
  );
}

// ─── SummaryCards ─────────────────────────────────────────────────────────────
function SummaryCards({ regions }) {
  const pppWins = regions.filter(function(r) { return getLeadingParty(r.candidates) === 'PPP'; }).length;
  const dpWins = regions.filter(function(r) { return getLeadingParty(r.candidates) === 'DP'; }).length;
  const otherWins = regions.length - pppWins - dpWins;

  const cards = [
    { label: '국민의힘 우세', value: pppWins + '석', color: partyInfo('PPP').color, sub: '17개 시도 기준' },
    { label: '더불어민주당 우세', value: dpWins + '석', color: partyInfo('DP').color, sub: '17개 시도 기준' },
    { label: '전국 투표율', value: '52.3%', color: '#60a5fa', sub: '사전투표 포함' },
    { label: '전국 개표율', value: regions.reduce(function(s, r) { return s + r.countingPct; }, 0) / regions.length < 99 ?
      (regions.reduce(function(s, r) { return s + r.countingPct; }, 0) / regions.length).toFixed(1) + '%' : '99.9%',
      color: '#34d399', sub: '시도 평균' },
  ];

  return React.createElement('div', { className: 'summary-grid' },
    cards.map(function(card, i) {
      return React.createElement('div', {
        key: i,
        className: 'summary-card',
        style: { animationDelay: i * 0.05 + 's' }
      },
        React.createElement('div', { className: 'summary-card-label' }, card.label),
        React.createElement('div', { className: 'summary-card-value', style: { color: card.color } }, card.value),
        React.createElement('div', { className: 'summary-card-sub' }, card.sub)
      );
    })
  );
}

// ─── MajorityBar ─────────────────────────────────────────────────────────────
function MajorityBar({ regions }) {
  const total = regions.length; // 17
  const half = Math.ceil(total / 2); // 9

  const tally = {};
  regions.forEach(function(r) {
    const party = getLeadingParty(r.candidates);
    tally[party] = (tally[party] || 0) + 1;
  });

  const segments = Object.keys(tally).map(function(key) {
    return { party: key, count: tally[key], pct: (tally[key] / total) * 100 };
  }).sort(function(a, b) { return b.count - a.count; });

  return React.createElement('div', { className: 'majority-wrap' },
    React.createElement('div', { className: 'majority-header' },
      React.createElement('span', { className: 'majority-title' }, '광역단체장 의석 현황 (17석 기준)'),
      React.createElement('span', { className: 'majority-threshold' }, '과반: ' + half + '석')
    ),
    React.createElement('div', { style: { position: 'relative', paddingTop: '22px' } },
      React.createElement('div', { className: 'majority-line-label' }, '과반 (' + half + '석)'),
      React.createElement('div', { className: 'majority-bar-container' },
        segments.map(function(seg) {
          return React.createElement('div', {
            key: seg.party,
            className: 'majority-segment',
            style: {
              width: seg.pct + '%',
              background: partyInfo(seg.party).color
            }
          },
            seg.count >= 2 ? seg.count + '석' : ''
          );
        }),
        React.createElement('div', { className: 'majority-line' })
      )
    ),
    React.createElement('div', { className: 'majority-legend' },
      segments.map(function(seg) {
        return React.createElement('div', { key: seg.party, className: 'majority-legend-item' },
          React.createElement('div', {
            className: 'legend-dot',
            style: { background: partyInfo(seg.party).color }
          }),
          React.createElement('span', null, partyInfo(seg.party).name),
          React.createElement('span', { className: 'majority-seat-count', style: { color: partyInfo(seg.party).color } },
            seg.count + '석'
          )
        );
      })
    )
  );
}

// ─── KoreaBubbleMap ───────────────────────────────────────────────────────────
function KoreaBubbleMap({ regions, selectedId, onRegionClick }) {
  const [tooltip, setTooltip] = useState(null);

  function handleMouseMove(e, region) {
    const leader = region.candidates.reduce(function(a, b) { return a.votePct > b.votePct ? a : b; });
    setTooltip({
      x: e.clientX + 12,
      y: e.clientY - 10,
      region: region,
      leader: leader
    });
  }

  function handleMouseLeave() {
    setTooltip(null);
  }

  const bubbles = regions.map(function(region) {
    const pos = MAP_POSITIONS[region.mapKey];
    if (!pos) return null;
    const leadParty = getLeadingParty(region.candidates);
    const color = partyInfo(leadParty).color;
    const isSelected = region.id === selectedId;
    const showLabel = pos.r >= 20;

    return React.createElement('g', {
      key: region.id,
      className: 'map-bubble',
      onClick: function() { onRegionClick(region.id); },
      onMouseMove: function(e) { handleMouseMove(e, region); },
      onMouseLeave: handleMouseLeave
    },
      isSelected && React.createElement('circle', {
        cx: pos.x, cy: pos.y, r: pos.r + 5,
        fill: 'none',
        stroke: 'white',
        strokeWidth: 2,
        opacity: 0.8
      }),
      React.createElement('circle', {
        cx: pos.x, cy: pos.y, r: pos.r,
        fill: color,
        className: 'map-bubble-circle',
        opacity: isSelected ? 1 : 0.82,
        stroke: isSelected ? 'white' : 'rgba(255,255,255,0.2)',
        strokeWidth: isSelected ? 2 : 1
      }),
      showLabel && React.createElement('text', {
        x: pos.x, y: pos.y + 1,
        textAnchor: 'middle',
        dominantBaseline: 'middle',
        fontSize: Math.max(8, pos.r * 0.35),
        fontWeight: '700',
        fill: 'white',
        pointerEvents: 'none',
        style: { userSelect: 'none' }
      }, pos.label)
    );
  });

  const usedParties = Array.from(new Set(regions.map(function(r) { return getLeadingParty(r.candidates); })));

  return React.createElement('div', { className: 'map-wrap' },
    React.createElement('div', { className: 'map-title' }, '시도별 우세 현황'),
    React.createElement('div', { className: 'map-svg-container' },
      React.createElement('svg', {
        viewBox: '0 0 300 430',
        className: 'map-svg',
        style: { background: 'transparent' }
      },
        React.createElement('rect', { width: 300, height: 430, fill: '#0d1829', rx: 8 }),
        bubbles
      )
    ),
    React.createElement('div', { className: 'map-legend' },
      usedParties.map(function(key) {
        return React.createElement('div', { key: key, className: 'map-legend-item' },
          React.createElement('div', {
            className: 'map-legend-dot',
            style: { background: partyInfo(key).color }
          }),
          React.createElement('span', null, partyInfo(key).name)
        );
      })
    ),
    tooltip && React.createElement('div', {
      className: 'map-tooltip',
      style: { left: tooltip.x, top: tooltip.y }
    },
      React.createElement('div', { className: 'map-tooltip-name' }, tooltip.region.fullName),
      React.createElement('div', { className: 'map-tooltip-cand' },
        tooltip.leader.name + ' (' + partyInfo(tooltip.leader.party).name + ')'
      ),
      React.createElement('div', { className: 'map-tooltip-pct', style: { color: partyInfo(tooltip.leader.party).color } },
        tooltip.leader.votePct.toFixed(1) + '%'
      )
    )
  );
}

// ─── CandidateCard ────────────────────────────────────────────────────────────
function CandidateCard({ cand, isTopVoter }) {
  const [expanded, setExpanded] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  const prevVotes = useRef(cand.votes);

  useEffect(function() {
    if (cand.votes !== prevVotes.current) {
      setHighlighted(true);
      const t = setTimeout(function() { setHighlighted(false); }, 800);
      prevVotes.current = cand.votes;
      return function() { clearTimeout(t); };
    }
  }, [cand.votes]);

  const info = partyInfo(cand.party);
  const statusLabel = cand.status === 'winning' ? '당선유력' : cand.status === 'leading' ? '선두' : '경쟁중';
  const statusClass = cand.status === 'winning' ? 'status-winning' : cand.status === 'leading' ? 'status-leading' : 'status-trailing';

  return React.createElement('div', {
    className: 'candidate-card ' + (isTopVoter ? cand.status : ''),
    style: { borderLeftColor: info.color }
  },
    React.createElement('div', { className: 'candidate-header' },
      React.createElement('div', { className: 'candidate-no' }, cand.no),
      React.createElement('span', { className: 'candidate-name' }, cand.name),
      React.createElement('span', {
        className: 'party-badge',
        style: { background: info.bg, color: info.color, border: '1px solid ' + info.color + '40' }
      }, info.name),
      React.createElement('span', { className: 'status-badge ' + statusClass }, statusLabel)
    ),
    React.createElement('div', { className: 'candidate-meta' },
      cand.age + '세 · ' + cand.gender + '성'
    ),
    React.createElement('div', { className: 'candidate-votes' },
      React.createElement('span', {
        className: 'vote-count' + (highlighted ? ' updated' : '')
      }, fmt(cand.votes) + '표'),
      React.createElement('span', { className: 'vote-pct', style: { color: info.color } },
        cand.votePct.toFixed(1) + '%'
      )
    ),
    React.createElement('div', { className: 'vote-bar-bg' },
      React.createElement('div', {
        className: 'vote-bar-fill',
        style: { width: cand.votePct + '%', background: info.color }
      })
    ),
    React.createElement('button', {
      className: 'candidate-expand-btn',
      onClick: function() { setExpanded(function(e) { return !e; }); }
    },
      expanded ? '▲ 접기' : '▼ 공약 · 프로필'
    ),
    expanded && React.createElement('div', { className: 'candidate-detail' },
      React.createElement('div', { className: 'detail-section-title' }, '프로필'),
      React.createElement('div', { className: 'profile-item' },
        React.createElement('span', { className: 'profile-label' }, '학력'),
        React.createElement('span', null, cand.profile.edu)
      ),
      React.createElement('div', { className: 'profile-item' },
        React.createElement('span', { className: 'profile-label' }, '경력'),
        React.createElement('span', null, cand.profile.career)
      ),
      React.createElement('div', { className: 'detail-section-title' }, '주요 공약'),
      React.createElement('div', { className: 'pledge-list' },
        cand.pledges.map(function(p, i) {
          return React.createElement('div', { key: i, className: 'pledge-item' },
            React.createElement('span', { className: 'pledge-cat' }, p.cat),
            React.createElement('span', { className: 'pledge-txt' }, p.txt)
          );
        })
      )
    )
  );
}

// ─── RegionDetail ─────────────────────────────────────────────────────────────
function RegionDetail({ region }) {
  if (!region) {
    return React.createElement('div', { className: 'region-detail' },
      React.createElement('div', { className: 'empty-state' },
        React.createElement('div', { className: 'empty-state-icon' }, '🗺'),
        React.createElement('div', { className: 'empty-state-text' }, '지역을 선택하면 상세 정보가 표시됩니다.')
      )
    );
  }

  const sortedCands = region.candidates.slice().sort(function(a, b) { return b.votePct - a.votePct; });
  const topVoter = sortedCands[0];

  return React.createElement('div', { className: 'region-detail' },
    React.createElement('div', { className: 'region-detail-header' },
      React.createElement('div', null,
        React.createElement('div', { className: 'region-fullname' }, region.fullName),
        React.createElement('div', { className: 'region-meta' },
          '유권자 ' + fmt(region.totalVoters) + '명'
        )
      ),
      React.createElement('div', { className: 'region-counting-block' },
        React.createElement('div', { className: 'region-counting-label' }, '개표율'),
        React.createElement('div', { className: 'region-counting-pct' }, Math.min(region.countingPct, 99.9).toFixed(1) + '%'),
        React.createElement('div', { className: 'region-counting-bar' },
          React.createElement('div', {
            className: 'region-counting-fill',
            style: { width: Math.min(region.countingPct, 99.9) + '%' }
          })
        )
      )
    ),
    React.createElement('div', { className: 'region-body' },
      React.createElement('div', { className: 'region-chart-side' },
        React.createElement(DonutChart, { candidates: sortedCands, size: 160 }),
        React.createElement('div', { className: 'region-chart-legend' },
          sortedCands.map(function(c) {
            const info = partyInfo(c.party);
            return React.createElement('div', { key: c.no, className: 'chart-legend-item' },
              React.createElement('div', { className: 'chart-legend-dot', style: { background: info.color } }),
              React.createElement('span', { className: 'chart-legend-name' }, c.name),
              React.createElement('span', { className: 'chart-legend-pct', style: { color: info.color } },
                c.votePct.toFixed(1) + '%'
              )
            );
          })
        )
      ),
      React.createElement('div', { className: 'region-candidates' },
        sortedCands.map(function(c) {
          return React.createElement(CandidateCard, {
            key: c.no,
            cand: c,
            isTopVoter: c.no === topVoter.no
          });
        })
      )
    )
  );
}

// ─── OverviewTab ─────────────────────────────────────────────────────────────
function OverviewTab({ regions, selectedId, onSelectRegion }) {
  const selectedRegion = regions.find(function(r) { return r.id === selectedId; }) || null;

  return React.createElement('div', null,
    React.createElement(SummaryCards, { regions: regions }),
    React.createElement(MajorityBar, { regions: regions }),
    React.createElement('div', { className: 'overview-grid' },
      React.createElement(KoreaBubbleMap, {
        regions: regions,
        selectedId: selectedId,
        onRegionClick: onSelectRegion
      }),
      React.createElement(RegionDetail, { region: selectedRegion })
    )
  );
}

// ─── LiveCountingTab ──────────────────────────────────────────────────────────
function LiveCountingTab({ regions, onSelectRegion }) {
  const [sortBy, setSortBy] = useState('region');

  const sorted = useMemo(function() {
    const arr = regions.slice();
    if (sortBy === 'counting') {
      arr.sort(function(a, b) { return b.countingPct - a.countingPct; });
    } else if (sortBy === 'gap') {
      arr.sort(function(a, b) {
        const gapA = Math.abs(b.candidates[0].votePct - (b.candidates[1] ? b.candidates[1].votePct : 0));
        const gapB = Math.abs(a.candidates[0].votePct - (a.candidates[1] ? a.candidates[1].votePct : 0));
        return gapA - gapB;
      });
    } else {
      arr.sort(function(a, b) { return a.name < b.name ? -1 : 1; });
    }
    return arr;
  }, [regions, sortBy]);

  return React.createElement('div', null,
    React.createElement('div', { className: 'section-header' },
      React.createElement('h2', { className: 'section-title' }, '실시간 개표 현황'),
      React.createElement('div', { className: 'sort-controls' },
        ['region', 'counting', 'gap'].map(function(key) {
          const labels = { region: '지역명', counting: '개표율', gap: '격차' };
          return React.createElement('button', {
            key: key,
            className: 'sort-btn' + (sortBy === key ? ' active' : ''),
            onClick: function() { setSortBy(key); }
          }, labels[key]);
        })
      )
    ),
    React.createElement('div', { className: 'regions-grid' },
      sorted.map(function(region, i) {
        const sortedCands = region.candidates.slice().sort(function(a, b) { return b.votePct - a.votePct; });
        const top = sortedCands[0];
        const second = sortedCands[1];
        const gap = second ? (top.votePct - second.votePct).toFixed(1) : '-';
        const info = partyInfo(top.party);

        return React.createElement('div', {
          key: region.id,
          className: 'region-card',
          style: {
            borderLeftColor: info.color,
            animationDelay: i * 0.03 + 's'
          },
          onClick: function() { onSelectRegion(region.id); }
        },
          React.createElement('div', { className: 'region-card-header' },
            React.createElement('span', { className: 'region-card-name', style: { color: info.color } }, region.name),
            React.createElement('span', { className: 'region-card-pct' }, Math.min(region.countingPct, 99.9).toFixed(1) + '% 개표')
          ),
          React.createElement('div', { className: 'region-card-top-cand' },
            React.createElement('span', { className: 'region-card-cand-name' },
              top.name,
              React.createElement('span', {
                style: {
                  fontSize: '11px',
                  marginLeft: '6px',
                  background: info.bg,
                  color: info.color,
                  padding: '1px 6px',
                  borderRadius: '4px'
                }
              }, info.name)
            ),
            React.createElement('span', { className: 'region-card-votes' }, fmt(top.votes) + '표')
          ),
          React.createElement('div', { className: 'region-card-bar' },
            React.createElement('div', {
              className: 'region-card-bar-fill',
              style: { width: top.votePct + '%', background: info.color }
            })
          ),
          React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '11px' } },
            React.createElement('span', { className: 'text-muted' }, top.votePct.toFixed(1) + '%'),
            second && React.createElement('span', { className: 'text-muted' },
              '격차 ' + gap + '%p'
            )
          )
        );
      })
    )
  );
}

// ─── RegionTab ────────────────────────────────────────────────────────────────
function RegionTab({ regions, selectedId, onSelectRegion }) {
  const [search, setSearch] = useState('');
  const [sortCands, setSortCands] = useState('votes');

  const filtered = useMemo(function() {
    if (!search) return regions;
    const q = search.toLowerCase();
    return regions.filter(function(r) {
      return r.name.includes(q) || r.fullName.includes(q);
    });
  }, [regions, search]);

  const selectedRegion = useMemo(function() {
    let r = regions.find(function(r) { return r.id === selectedId; });
    if (!r) return null;
    const sorted = r.candidates.slice().sort(function(a, b) {
      if (sortCands === 'votes') return b.votePct - a.votePct;
      return a.no - b.no;
    });
    return Object.assign({}, r, { candidates: sorted });
  }, [regions, selectedId, sortCands]);

  return React.createElement('div', null,
    React.createElement('div', { className: 'region-selector' },
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' } },
        React.createElement('span', { style: { fontWeight: '700', fontSize: '14px' } }, '시도 선택'),
        React.createElement('input', {
          type: 'text',
          placeholder: '지역 검색...',
          value: search,
          onChange: function(e) { setSearch(e.target.value); },
          style: {
            background: 'var(--bg3)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text)',
            padding: '6px 12px',
            fontSize: '12px',
            outline: 'none',
            width: '140px'
          }
        })
      ),
      React.createElement('div', { className: 'region-btn-grid' },
        filtered.map(function(r) {
          const info = partyInfo(getLeadingParty(r.candidates));
          return React.createElement('button', {
            key: r.id,
            className: 'region-btn' + (selectedId === r.id ? ' active' : ''),
            onClick: function() { onSelectRegion(r.id); }
          },
            React.createElement('div', {
              className: 'region-btn-dot',
              style: { background: info.color }
            }),
            r.name
          );
        })
      )
    ),
    selectedRegion && React.createElement('div', { style: { marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'center' } },
      React.createElement('span', { style: { fontSize: '13px', color: 'var(--text2)' } }, '후보 정렬:'),
      React.createElement('button', {
        className: 'sort-btn' + (sortCands === 'votes' ? ' active' : ''),
        onClick: function() { setSortCands('votes'); }
      }, '득표순'),
      React.createElement('button', {
        className: 'sort-btn' + (sortCands === 'no' ? ' active' : ''),
        onClick: function() { setSortCands('no'); }
      }, '기호순')
    ),
    React.createElement(RegionDetail, { region: selectedRegion })
  );
}

// ─── AnalysisTab ──────────────────────────────────────────────────────────────
function AnalysisTab({ regions }) {
  const [partyFilter, setPartyFilter] = useState('ALL');

  const barData = useMemo(function() {
    let data = regions.map(function(r) {
      const leader = r.candidates.reduce(function(a, b) { return a.votePct > b.votePct ? a : b; });
      return { name: r.name, party: leader.party, pct: leader.votePct };
    });
    if (partyFilter !== 'ALL') {
      data = data.filter(function(d) { return d.party === partyFilter; });
    }
    data.sort(function(a, b) { return b.pct - a.pct; });
    return data;
  }, [regions, partyFilter]);

  const partyFilters = ['ALL', 'PPP', 'DP', 'RP', 'IND'];
  const partyFilterLabels = { ALL: '전체', PPP: '국민의힘', DP: '더불어민주당', RP: '조국혁신당', IND: '무소속' };

  return React.createElement('div', null,
    React.createElement('div', { className: 'analysis-section' },
      React.createElement('div', { className: 'analysis-section-title' }, '시도별 선두 득표율'),
      React.createElement('div', { className: 'filter-chips' },
        partyFilters.map(function(key) {
          const info = partyInfo(key);
          return React.createElement('button', {
            key: key,
            className: 'filter-chip' + (partyFilter === key ? ' active' : ''),
            style: partyFilter === key ? { background: info.color, color: 'white', borderColor: info.color } : {},
            onClick: function() { setPartyFilter(key); }
          }, partyFilterLabels[key]);
        })
      ),
      React.createElement('div', { className: 'bar-chart-rows' },
        barData.map(function(d, i) {
          const info = partyInfo(d.party);
          return React.createElement('div', {
            key: d.name,
            className: 'bar-chart-row',
            style: { animationDelay: i * 0.04 + 's' }
          },
            React.createElement('div', { className: 'bar-chart-label' }, d.name),
            React.createElement('div', { className: 'bar-chart-bar-bg' },
              React.createElement('div', {
                className: 'bar-chart-bar-fill',
                style: { width: d.pct + '%', background: info.color }
              }, info.name)
            ),
            React.createElement('div', { className: 'bar-chart-val' }, d.pct.toFixed(1) + '%')
          );
        })
      )
    ),
    React.createElement('div', { className: 'analysis-section' },
      React.createElement('div', { className: 'analysis-section-title' }, '역대 지방선거 광역단체장 결과 비교'),
      React.createElement('div', { className: 'hist-chart' },
        HISTORICAL.map(function(h) {
          const total = h.PPP + h.DP + h.others;
          return React.createElement('div', { key: h.election, className: 'hist-row' },
            React.createElement('div', { className: 'hist-label' }, h.election),
            React.createElement('div', { className: 'hist-bar-wrap' },
              React.createElement('div', {
                className: 'hist-segment',
                style: { width: (h.PPP / total * 100) + '%', background: partyInfo('PPP').color }
              }, h.PPP > 0 ? h.PPP + '석' : ''),
              React.createElement('div', {
                className: 'hist-segment',
                style: { width: (h.DP / total * 100) + '%', background: partyInfo('DP').color }
              }, h.DP > 0 ? h.DP + '석' : ''),
              h.others > 0 && React.createElement('div', {
                className: 'hist-segment',
                style: { width: (h.others / total * 100) + '%', background: '#6B7280' }
              }, h.others + '석')
            ),
            React.createElement('div', { className: 'hist-total' }, '총 ' + total + '석')
          );
        })
      )
    ),
    React.createElement('div', { className: 'analysis-section' },
      React.createElement('div', { className: 'analysis-section-title' }, '분석 · 해설'),
      React.createElement('div', { className: 'analysis-cards' },
        ANALYSIS.map(function(a) {
          return React.createElement('div', { key: a.id, className: 'analysis-card' },
            React.createElement('div', { className: 'analysis-card-title' }, a.title),
            React.createElement('div', { className: 'analysis-card-author' }, a.author),
            React.createElement('div', { className: 'analysis-card-date' }, a.date),
            React.createElement('div', { className: 'analysis-card-summary' }, a.summary)
          );
        })
      )
    )
  );
}

// ─── NewsTab ──────────────────────────────────────────────────────────────────
function NewsTab() {
  const [catFilter, setCatFilter] = useState('전체');
  const cats = ['전체', '속보', '분석', '투표율'];

  const filtered = useMemo(function() {
    if (catFilter === '전체') return NEWS;
    return NEWS.filter(function(n) { return n.category === catFilter; });
  }, [catFilter]);

  return React.createElement('div', null,
    React.createElement('div', { className: 'section-header' },
      React.createElement('h2', { className: 'section-title' }, '선거 뉴스')
    ),
    React.createElement('div', { className: 'news-filters' },
      cats.map(function(cat) {
        return React.createElement('button', {
          key: cat,
          className: 'news-filter-btn' + (catFilter === cat ? ' active' : ''),
          onClick: function() { setCatFilter(cat); }
        }, cat);
      })
    ),
    React.createElement('div', { className: 'news-grid' },
      filtered.map(function(n, i) {
        return React.createElement('div', {
          key: n.id,
          className: 'news-card',
          style: { animationDelay: i * 0.05 + 's' }
        },
          React.createElement('div', { className: 'news-card-left' },
            React.createElement('span', { className: 'news-category-badge cat-' + n.category }, n.category),
            React.createElement('span', { className: 'news-time' }, n.time),
            React.createElement('span', { className: 'news-source' }, n.source)
          ),
          React.createElement('div', { className: 'news-card-body' },
            React.createElement('div', { className: 'news-title' }, n.title),
            React.createElement('div', { className: 'news-summary' }, n.summary)
          )
        );
      })
    ),
    filtered.length === 0 && React.createElement('div', { className: 'empty-state' },
      React.createElement('div', { className: 'empty-state-icon' }, '📰'),
      React.createElement('div', { className: 'empty-state-text' }, '해당 카테고리의 뉴스가 없습니다.')
    )
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────
function Header({ activeTab, onTabChange, onSelectRegion }) {
  const tabs = [
    { id: 'overview', label: '개요' },
    { id: 'live', label: '실시간개표' },
    { id: 'regions', label: '지역별현황' },
    { id: 'analysis', label: '데이터분석' },
    { id: 'news', label: '뉴스' },
  ];

  return React.createElement('div', null,
    React.createElement('header', { className: 'header' },
      React.createElement('div', { className: 'header-inner' },
        React.createElement('div', { className: 'header-brand' },
          React.createElement('div', { className: 'header-badge' },
            React.createElement('div', { className: 'live-dot' }),
            'LIVE · 제9회 전국동시지방선거'
          ),
          React.createElement('h1', { className: 'header-title' }, '제9회 전국동시지방선거'),
          React.createElement('div', { className: 'header-date' }, '2026년 6월 4일 · 개표 진행중')
        ),
        React.createElement('div', { className: 'header-middle' },
          React.createElement(SearchBar, { onSelectRegion: function(id) {
            onSelectRegion(id);
            onTabChange('regions');
          }})
        )
      )
    ),
    React.createElement('nav', { className: 'nav-wrap' },
      React.createElement('div', { className: 'nav-tabs' },
        tabs.map(function(tab) {
          return React.createElement('button', {
            key: tab.id,
            className: 'nav-tab' + (activeTab === tab.id ? ' active' : ''),
            onClick: function() { onTabChange(tab.id); }
          }, tab.label);
        })
      )
    )
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRegionId, setSelectedRegionId] = useState('seoul');
  const [liveRegions, setLiveRegions] = useState(function() {
    return REGIONS.map(function(r) { return JSON.parse(JSON.stringify(r)); });
  });
  const [countingPct, setCountingPct] = useState(68.4);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Simulation engine
  useEffect(function() {
    const interval = setInterval(function() {
      setCountingPct(function(prev) {
        return Math.min(prev + (Math.random() * 0.6 + 0.2), 99.9);
      });

      setLiveRegions(function(prevRegions) {
        return prevRegions.map(function(region) {
          if (region.countingPct >= 100) return region;
          const inc = Math.random() * 1.1 + 0.1;
          const newPct = Math.min(region.countingPct + inc, 100);

          const newCandidates = region.candidates.map(function(cand) {
            const voteInc = Math.floor(cand.votes * (inc / 100) * (0.9 + Math.random() * 0.2));
            return Object.assign({}, cand, { votes: cand.votes + voteInc });
          });

          return Object.assign({}, region, {
            countingPct: newPct,
            candidates: newCandidates
          });
        });
      });

      setLastUpdate(new Date());
    }, 4000);

    return function() { clearInterval(interval); };
  }, []);

  function handleSelectRegion(id) {
    setSelectedRegionId(id);
    if (activeTab === 'live') {
      setActiveTab('regions');
    }
  }

  function renderTab() {
    switch (activeTab) {
      case 'overview':
        return React.createElement(OverviewTab, {
          regions: liveRegions,
          selectedId: selectedRegionId,
          onSelectRegion: function(id) {
            setSelectedRegionId(id);
          }
        });
      case 'live':
        return React.createElement(LiveCountingTab, {
          regions: liveRegions,
          onSelectRegion: handleSelectRegion
        });
      case 'regions':
        return React.createElement(RegionTab, {
          regions: liveRegions,
          selectedId: selectedRegionId,
          onSelectRegion: setSelectedRegionId
        });
      case 'analysis':
        return React.createElement(AnalysisTab, { regions: liveRegions });
      case 'news':
        return React.createElement(NewsTab, null);
      default:
        return null;
    }
  }

  return React.createElement('div', null,
    React.createElement(Header, {
      activeTab: activeTab,
      onTabChange: setActiveTab,
      onSelectRegion: handleSelectRegion
    }),
    React.createElement(LiveBanner, {
      countingPct: countingPct,
      lastUpdate: lastUpdate
    }),
    React.createElement('main', { className: 'main' },
      renderTab()
    ),
    React.createElement('footer', { className: 'footer' },
      React.createElement('div', null, '제9회 전국동시지방선거 결과 · 2026년 6월 4일'),
      React.createElement('div', { className: 'footer-note' }, '본 페이지의 데이터는 시뮬레이션 목적의 모의 데이터입니다. 실제 선거 결과와 무관합니다.')
    )
  );
}

// ─── Mount ────────────────────────────────────────────────────────────────────
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));
