import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants';

interface ContactListCardProps {
    lead: {
        id?: string;
        place_id: string;
        name: string;
        vicinity: string;
        rating: number;
        latitude?: number;
        longitude?: number;
        matchScore?: number;
        business_type?: string;
        industry?: string;
        title?: string;
        action?: string;
        leadSource?: string;
        status?: string;
        city?: string;
        state?: string;
    };
    isHighlighted?: boolean;
}

const getStatusColor = (status: string) => {
    switch (status) {
        case 'New': return '#007bff';
        case 'Contacted': return '#fd7e14';
        case 'Qualified': return '#28a745';
        case 'Proposal': return '#6f42c1';
        case 'Negotiation': return '#ffc107';
        case 'Closed Won': return '#28a745';
        case 'Closed Lost': return '#dc3545';
        default: return '#6c757d';
    }
};

export default function ContactListCard({ lead, isHighlighted }: ContactListCardProps) {
    const matchScore = lead.matchScore || lead.rating * 20; // Convert rating to percentage if no matchScore
    const highlight = matchScore > 80;
    const cityAndState = `${lead.city}, ${lead.state}`;
    const location = lead.vicinity || cityAndState || 'Location not available';

    return (
        <View style={[styles.card, isHighlighted && (highlight && styles.highlight)]}>
            <View style={styles.header}>
                <Text style={styles.name}>{lead.name}</Text>
                {lead.status ? (
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(lead.status) }]}>
                        <Text style={styles.statusText}>{lead.status}</Text>
                    </View>
                ) : (
                    <>
                        {!isHighlighted && <Text style={styles.rating}>⭐ {lead.rating}</Text>}
                    </>
                )}
                {isHighlighted && (
                    <View style={styles.scoreContainer}>
                        <Text style={[styles.matchScore, highlight && styles.highlightScore]}>
                            {Math.round(matchScore)}% Match
                        </Text>
                    </View>
                )}
            </View>

            <Text style={styles.location}>{location}</Text>

            {lead.business_type && (
                <View style={styles.businessInfo}>
                    <Text style={styles.businessType}>{lead.business_type}</Text>
                    {lead.industry && (
                        <Text style={styles.industry}>• {lead.industry}</Text>
                    )}
                </View>
            )}

            {isHighlighted && (
                <View style={styles.footer}>
                    <Text style={styles.rating}>⭐ {lead.rating}</Text>
                    {highlight && (
                        <View style={styles.highMatchBadge}>
                            <Text style={styles.badgeText}>High Match</Text>
                        </View>
                    )}
                </View>
            )}
            {lead.leadSource && (
                <Text style={styles.leadSource}>Source: <Text style={{ color: Colors.black }}>{lead.leadSource}</Text></Text>
            )}
        </View>
    );
}


const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        marginVertical: 8,
        borderWidth: 1,
        borderColor: '#e6e6e6',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
    },
    highlight: {
        borderColor: '#4CAF50',
        backgroundColor: '#f8fff8',
        borderWidth: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    name: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.black,
        flex: 1,
        marginRight: 8,
    },
    scoreContainer: {
        alignItems: 'flex-end',
    },
    matchScore: {
        fontSize: 14,
        fontWeight: '600',
        color: '#7f8c8d',
        backgroundColor: '#ecf0f1',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    highlightScore: {
        backgroundColor: '#4CAF50',
        color: '#ffffff',
    },
    location: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 8,
        lineHeight: 20,
    },
    businessInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    businessType: {
        fontSize: 12,
        color: '#3498db',
        backgroundColor: '#e3f2fd',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        fontWeight: '500',
    },
    industry: {
        fontSize: 12,
        color: '#9b59b6',
        marginLeft: 8,
        fontWeight: '500',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    rating: {
        fontSize: 14,
        color: '#f39c12',
        fontWeight: '600',
    },
    highMatchBadge: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: '600',
    },
    leadSource: {
        fontSize: 12,
        color: '#95a5a6',
        fontStyle: 'italic',
        textAlign: 'right',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: '600',
    },
});