from flask import Flask, request, jsonify
from flask_cors import CORS
import math

BLUEPRINTS = {
    'Moon': {
        'grid_spacing': 4,
        'narrative': 'Lunar regolith shielding favours compact concentric rings.',
        'recommended': {
            'Living Pod': 2,
            'Greenhouse': 1,
            'Solar Array': 1,
            'Water Reclaimer': 1,
        },
    },
    'Mars': {
        'grid_spacing': 5,
        'narrative': 'Martian storms demand redundant food + power lines.',
        'recommended': {
            'Living Pod': 2,
            'Greenhouse': 2,
            'Solar Array': 2,
            'Water Reclaimer': 1,
        },
    },
    'Space Station': {
        'grid_spacing': 3.5,
        'narrative': 'Microgravity habitats stay balanced with radial symmetry.',
        'recommended': {
            'Living Pod': 1,
            'Lab': 1,
            'Control Center': 1,
            'Solar Array': 1,
        },
    },
}

app = Flask(__name__)
CORS(app)  # allow all origins for hackathon dev

# Simple module defaults in case client sends minimal shape
DEFAULTS = {
    'Living Pod': { 'size': 12, 'oxygen': -2, 'energy': -1, 'water': -1, 'color': '#4C7CF3' },
    'Lab': { 'size': 20, 'oxygen': -3, 'energy': -5, 'water': -1, 'color': '#9C6DFD' },
    'Greenhouse': { 'size': 25, 'oxygen': 6, 'energy': -2, 'water': -4, 'color': '#72e072' },
    'Control Center': { 'size': 15, 'oxygen': -1, 'energy': -3, 'water': 0, 'color': '#00CED1' },
    'Solar Array': { 'size': 30, 'oxygen': 0, 'energy': 10, 'water': 0, 'color': '#FFD700' },
    'Water Reclaimer': { 'size': 18, 'oxygen': 0, 'energy': -2, 'water': 6, 'color': '#1E90FF' },
}

# Heuristic layout generator
# Inputs: environment (Moon/Mars/Space Station), modules: [{ type, size, oxygen, energy, water, position? }]
# Output: modules array with updated positions and potential additions for balance

def compute_layout(env, modules):
    n = len(modules)
    out = []
    for i, m in enumerate(modules):
        # ensure defaults merged
        base = DEFAULTS.get(m.get('type'), {})
        merged = { **base, **m }
        if env == 'Moon':
            r = max(2, math.ceil(math.sqrt(n)))
            x = (i % r) - r / 2
            z = math.floor(i / r) - r / 2
        elif env == 'Mars':
            x = i - n / 2
            z = math.sin(i) * 0.5
        else:
            angle = (i / max(1, n)) * math.pi * 2
            radius = 4 + (i % 3)
            x = math.cos(angle) * radius
            z = math.sin(angle) * radius
        merged['position'] = [x, 0.5, z]
        merged['id'] = merged.get('id') or f"{merged['type'].lower().replace(' ', '-')}-{i}"
        out.append(merged)

    totals = { 'energy': 0, 'oxygen': 0, 'water': 0 }
    for m in out:
        totals['energy'] += m.get('energy', 0)
        totals['oxygen'] += m.get('oxygen', 0)
        totals['water'] += m.get('water', 0)

    additions = []
    add_pos = 6
    if totals['energy'] < 0:
        additions.append({ **DEFAULTS['Solar Array'], 'type': 'Solar Array', 'position': [add_pos, 0.5, 0] })
        add_pos += 2
    if totals['oxygen'] < 0:
        additions.append({ **DEFAULTS['Greenhouse'], 'type': 'Greenhouse', 'position': [add_pos, 0.5, 2] })
        add_pos += 2
    if totals['water'] < 0:
        additions.append({ **DEFAULTS['Water Reclaimer'], 'type': 'Water Reclaimer', 'position': [add_pos, 0.5, -2] })

    return out + additions


def manhattan(a, b):
    return abs(a['x'] - b['x']) + abs(a['z'] - b['z'])


def compute_metrics(env, modules):
    blueprint = BLUEPRINTS.get(env, BLUEPRINTS['Moon'])
    spacing = blueprint['grid_spacing']

    totals = { 'energy': 0, 'oxygen': 0, 'water': 0 }
    living = []
    greenhouse = []
    solar_count = 0
    lab_count = 0

    for module in modules:
        totals['energy'] += module.get('energy', 0)
        totals['oxygen'] += module.get('oxygen', 0)
        totals['water'] += module.get('water', 0)

        position = module.get('position', [0, 0.5, 0])
        coord = { 'x': position[0] / spacing, 'z': position[2] / spacing }
        mtype = module.get('type', '').lower()
        if 'living' in mtype:
            living.append(coord)
        if 'greenhouse' in mtype:
            greenhouse.append(coord)
        if 'solar' in mtype:
            solar_count += 1
        if 'lab' in mtype:
            lab_count += 1

    core = living[0] if living else { 'x': 0, 'z': 0 }

    sustainability = round(
        sum(18 / max(1, manhattan(coord, core)) for coord in greenhouse) +
        solar_count * 12 +
        len(living) * 4 +
        max(0, totals['oxygen']) * 1.2 +
        max(0, totals['water']) * 0.9
    )

    habitability = round(
        len(living) * 20 +
        lab_count * 8 +
        len(greenhouse) * 5 -
        max(0, solar_count - len(living)) * 2 +
        max(0, totals['energy']) * 0.8
    )

    resilience_base = max(0, totals['energy']) + max(0, totals['water']) + max(0, totals['oxygen'])
    resilience_penalty = max(0, -totals['energy']) * 5 + max(0, -totals['water']) * 4 + max(0, -totals['oxygen']) * 4
    environment_boost = 12 if env == 'Mars' else 18 if env == 'Space Station' else 8
    resilience = max(12, round(resilience_base * 1.1 + environment_boost - resilience_penalty))

    return {
        'sustainability': sustainability,
        'habitability': habitability,
        'resilience': resilience,
    }, totals


def build_connections(env, modules):
    blueprint = BLUEPRINTS.get(env, BLUEPRINTS['Moon'])
    spacing = blueprint['grid_spacing']
    living_id = None
    coordinates = {}

    for module in modules:
        pos = module.get('position', [0, 0.5, 0])
        coord = { 'x': pos[0] / spacing, 'z': pos[2] / spacing }
        coordinates[module['id']] = coord
        if living_id is None and 'living' in module.get('type', '').lower():
            living_id = module['id']

    if living_id is None and modules:
        living_id = modules[0]['id']

    connections = []
    seen = set()

    for module in modules:
        if module['id'] == living_id:
            continue
        key = tuple(sorted((module['id'], living_id)))
        if key in seen:
            continue
        seen.add(key)
        length = manhattan(coordinates[module['id']], coordinates[living_id]) * spacing
        connections.append({
            'from': module['id'],
            'to': living_id,
            'type': 'corridor',
            'length': length,
        })

    return connections


def build_insights(env, totals, metrics, modules):
    blueprint = BLUEPRINTS.get(env, BLUEPRINTS['Moon'])
    insights = [f"Configured for {env} operations — {blueprint['narrative']}"]

    energy_descriptor = 'surplus' if totals['energy'] >= 0 else 'deficit'
    insights.append(
        f"Energy {energy_descriptor}: {totals['energy']:+.1f} kWh. {'Capacity available for expansion.' if totals['energy'] >= 0 else 'Add solar or battery modules to stabilise.'}"
    )

    oxygen_descriptor = 'balanced' if totals['oxygen'] >= 0 else 'critically low'
    insights.append(
        f"Oxygen {oxygen_descriptor} at {totals['oxygen']:+.1f} units. {'Greenhouses sustain crew life support.' if totals['oxygen'] >= 0 else 'Increase plant production immediately.'}"
    )

    if totals['water'] < 0:
        insights.append('Water cycle deficit detected — prioritise recycling upgrades.')
    else:
        insights.append('Water reserves trending positive, enabling hydroponic expansion.')

    recommendations = []
    if metrics['resilience'] < 30:
        recommendations.append('Boost resilience by distributing solar arrays across multiple junctions.')
    for module, target in blueprint.get('recommended', {}).items():
        if isinstance(target, dict):
            target = target.get('min', 1)
        count = sum(1 for item in modules if item.get('type') == module)
        if count < target:
            recommendations.append(f"Add {target - count} more {module} module{'s' if target - count != 1 else ''} to match {env} mission guidelines.")
    if not recommendations:
        recommendations.append('Layout meets mission baselines. Consider adding leisure pods for crew morale.')

    return insights, recommendations

@app.post('/generate')
def generate():
    data = request.get_json(force=True) or {}
    env = data.get('environment', 'Moon')
    modules = data.get('modules', [])
    layout = compute_layout(env, modules)
    metrics, totals = compute_metrics(env, layout)
    connections = build_connections(env, layout)
    insights, recommendations = build_insights(env, totals, metrics, layout)
    return jsonify({
        'modules': layout,
        'metrics': metrics,
        'connections': connections,
        'insights': insights,
        'recommendations': recommendations,
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)
