import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { Colors, Images } from "../constants";

export interface GalleryDetailCardItem {
    id: number;
    key: string;
    value: string;
    seeMore?: boolean;
}

interface GalleryDetailCardProps {
    imageUrl: string;
    topData?: Array<GalleryDetailCardItem>;
}

const GalleryDetailCard: React.FC<GalleryDetailCardProps> = ({ imageUrl, topData }) => {

    const [onToggleSeeMore, setOnToggleSeeMore] = React.useState<boolean>(true);

    return (
        <View style={styles.container}>
            <Text style={styles.mainTitle}>Image Details</Text>
            <Image source={{ uri: imageUrl }} style={styles.imageStyle} resizeMode={"stretch"} />
            {topData && Array.isArray(topData) && topData.length > 0 ? (
                topData.map((item, index) => {
                    const { key, value, seeMore } = item;
                    return (
                        <View key={`${key}-${index}`} style={styles.cardContainer}>
                            <View style={styles.keyContainer}>
                                <Text style={styles.title}>{key}</Text>
                            </View>
                            <View style={styles.valueContainer}>
                                <Text style={styles.detailText} numberOfLines={seeMore && onToggleSeeMore ? 1 : undefined}>
                                    {value}
                                </Text>
                                {seeMore && (
                                    <Text
                                        style={styles.seeMoreText}
                                        onPress={() => {
                                            if (seeMore) {
                                                setOnToggleSeeMore(!onToggleSeeMore);
                                            }
                                        }}
                                    >
                                        (See {!onToggleSeeMore ? 'Less' : 'More'})
                                    </Text>
                                )}
                            </View>
                        </View>
                    )
                })
            ) : (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No details available</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // flex: 1,
        padding: 16,
        // backgroundColor: Colors.white,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: Colors.borderPrimary,
        gap: 12,
    },
    title: {
        fontSize: 13,
        color: Colors.gray700,
        fontWeight: '500',
    },
    detailText: {
        fontSize: 13,
        color: Colors.black,
        fontWeight: '600',
        textAlign: 'right',
    },
    cardContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
    },
    keyContainer: {
        flex: 1,
    },
    valueContainer: {
        flex: 1,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
    },
    emptyText: {
        fontSize: 14,
        color: Colors.gray700,
        fontStyle: 'italic',
    },
    mainTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        color: Colors.black,
    },
    imageStyle: {
        width: '100%',
        height: 100,
        marginBottom: 12,
        borderRadius: 8,
        backgroundColor: Colors.error,
    },
    seeMoreText: {
        fontSize: 12,
        color: Colors.primary,
        fontWeight: '600',
        textAlign: 'right',
    },
});

export default GalleryDetailCard;